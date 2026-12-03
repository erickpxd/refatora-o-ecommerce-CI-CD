locals {
  use_registry_secret = var.registry_username != "" && var.registry_password != ""
  common_labels       = {
    app        = "qatu"
    managed-by = "terraform"
  }
}

resource "kubernetes_deployment_v1" "api_db" {
  metadata {
    name      = "api-db"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "api-db" })
  }

  spec {
    replicas = 1

    strategy {
      type = "Recreate"
    }

    selector {
      match_labels = {
        app       = "qatu"
        component = "api-db"
      }
    }

    template {
      metadata {
        labels = merge(local.common_labels, { component = "api-db" })
      }

      spec {
        container {
          name  = "api-db"
          image = var.images.postgres

          port {
            container_port = var.ports.postgres
            protocol       = "TCP"
          }

          env {
            name  = "POSTGRES_DB"
            value = var.api_postgres_db
          }

          env {
            name  = "POSTGRES_USER"
            value = var.api_postgres_user
          }

          env {
            name = "POSTGRES_PASSWORD"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.qatu_secrets.metadata[0].name
                key  = "API_POSTGRES_PASSWORD"
              }
            }
          }

          volume_mount {
            name       = "api-pgdata"
            mount_path = "/var/lib/postgresql/data"
          }

          liveness_probe {
            exec {
              command = ["/bin/sh", "-c", "pg_isready -U \"$POSTGRES_USER\" -d \"$POSTGRES_DB\""]
            }
            initial_delay_seconds = 10
            period_seconds        = 5
            timeout_seconds       = 3
            failure_threshold     = 10
          }

          readiness_probe {
            exec {
              command = ["/bin/sh", "-c", "pg_isready -U \"$POSTGRES_USER\" -d \"$POSTGRES_DB\""]
            }
            period_seconds = 5
          }
        }

        volume {
          name = "api-pgdata"
          persistent_volume_claim {
            claim_name = kubernetes_persistent_volume_claim_v1.api_pgdata.metadata[0].name
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment_v1" "messages_db" {
  metadata {
    name      = "messages-db"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "messages-db" })
  }

  spec {
    replicas = 1

    strategy {
      type = "Recreate"
    }

    selector {
      match_labels = {
        app       = "qatu"
        component = "messages-db"
      }
    }

    template {
      metadata {
        labels = merge(local.common_labels, { component = "messages-db" })
      }

      spec {
        container {
          name  = "messages-db"
          image = var.images.postgres

          port {
            container_port = var.ports.postgres
            protocol       = "TCP"
          }

          env {
            name  = "POSTGRES_DB"
            value = var.messages_postgres_db
          }

          env {
            name  = "POSTGRES_USER"
            value = var.messages_postgres_user
          }

          env {
            name = "POSTGRES_PASSWORD"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.qatu_secrets.metadata[0].name
                key  = "MESSAGES_POSTGRES_PASSWORD"
              }
            }
          }

          volume_mount {
            name       = "messages-pgdata"
            mount_path = "/var/lib/postgresql/data"
          }

          liveness_probe {
            exec {
              command = ["/bin/sh", "-c", "pg_isready -U \"$POSTGRES_USER\" -d \"$POSTGRES_DB\""]
            }
            initial_delay_seconds = 10
            period_seconds        = 5
            timeout_seconds       = 3
            failure_threshold     = 10
          }

          readiness_probe {
            exec {
              command = ["/bin/sh", "-c", "pg_isready -U \"$POSTGRES_USER\" -d \"$POSTGRES_DB\""]
            }
            period_seconds = 5
          }
        }

        volume {
          name = "messages-pgdata"
          persistent_volume_claim {
            claim_name = kubernetes_persistent_volume_claim_v1.messages_pgdata.metadata[0].name
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment_v1" "api" {
  metadata {
    name      = "api"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "api", tier = "backend" })
  }

  spec {
    replicas = var.replicas.api

    selector {
      match_labels = {
        app       = "qatu"
        component = "api"
      }
    }

    template {
      metadata {
        annotations = local.telemetry_annotations
        labels      = merge(local.common_labels, { component = "api", tier = "backend" })
      }

      spec {
        dynamic "volume" {
          for_each = kubernetes_config_map_v1.http_telemetry[*].metadata[0].name
          content {
            name = "http-telemetry"
            config_map {
              name = volume.value
            }
          }
        }

        dynamic "image_pull_secrets" {
          for_each = local.use_registry_secret ? [1] : []
          content {
            name = kubernetes_secret_v1.gitlab_registry[0].metadata[0].name
          }
        }

        container {
          name              = "api"
          image             = var.images.api
          image_pull_policy = var.image_pull_policy

          port {
            container_port = var.ports.api
            protocol       = "TCP"
          }

          dynamic "port" {
            for_each = var.telemetry.enabled ? [var.telemetry.metrics_port] : []
            content {
              name           = "qatu-metrics"
              container_port = port.value
            }
          }

          dynamic "env" {
            for_each = var.telemetry.enabled ? merge(local.telemetry_env, {
              OTEL_SERVICE_NAME         = "qatu-api"
              QATU_ACCEPT_TRACE_CONTEXT = "true"
            }) : {}
            content {
              name  = env.key
              value = env.value
            }
          }

          dynamic "resources" {
            for_each = var.telemetry.enabled ? [local.telemetry_resources.api] : []
            content {
              requests = resources.value.requests
              limits   = resources.value.limits
            }
          }

          dynamic "volume_mount" {
            for_each = var.telemetry.enabled ? [1] : []
            content {
              name       = "http-telemetry"
              mount_path = "/opt/qatu-telemetry"
              read_only  = true
            }
          }

          env {
            name  = "NODE_ENV"
            value = "production"
          }

          env {
            name  = "PORT"
            value = tostring(var.ports.api)
          }

          env {
            name  = "CORS_ORIGINS"
            value = var.cors_origins
          }

          env {
            name  = "FEATURE_NEW_CHECKOUT"
            value = var.feature_new_checkout
          }

          env {
            name = "DATABASE_URL"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.qatu_secrets.metadata[0].name
                key  = "API_DATABASE_URL"
              }
            }
          }

          env {
            name = "JWT_SECRET"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.qatu_secrets.metadata[0].name
                key  = "JWT_SECRET"
              }
            }
          }

          liveness_probe {
            tcp_socket {
              port = var.ports.api
            }
            initial_delay_seconds = 20
            period_seconds        = 10
          }

          readiness_probe {
            http_get {
              path = "/products/all"
              port = var.ports.api
            }
            initial_delay_seconds = 10
            period_seconds        = 5
          }
        }
      }
    }
  }

  depends_on = [kubernetes_deployment_v1.api_db]
}

resource "kubernetes_deployment_v1" "messages" {
  metadata {
    name      = "messages"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "messages", tier = "backend" })
  }

  spec {
    replicas = var.replicas.messages

    selector {
      match_labels = {
        app       = "qatu"
        component = "messages"
      }
    }

    template {
      metadata {
        annotations = local.telemetry_annotations
        labels      = merge(local.common_labels, { component = "messages", tier = "backend" })
      }

      spec {
        dynamic "volume" {
          for_each = kubernetes_config_map_v1.http_telemetry[*].metadata[0].name
          content {
            name = "http-telemetry"
            config_map {
              name = volume.value
            }
          }
        }

        dynamic "image_pull_secrets" {
          for_each = local.use_registry_secret ? [1] : []
          content {
            name = kubernetes_secret_v1.gitlab_registry[0].metadata[0].name
          }
        }

        container {
          name              = "messages"
          image             = var.images.messages
          image_pull_policy = var.image_pull_policy

          port {
            container_port = var.ports.messages
            protocol       = "TCP"
          }

          dynamic "port" {
            for_each = var.telemetry.enabled ? [var.telemetry.metrics_port] : []
            content {
              name           = "qatu-metrics"
              container_port = port.value
            }
          }

          dynamic "env" {
            for_each = var.telemetry.enabled ? merge(local.telemetry_env, {
              OTEL_SERVICE_NAME = "qatu-messages"
            }) : {}
            content {
              name  = env.key
              value = env.value
            }
          }

          dynamic "resources" {
            for_each = var.telemetry.enabled ? [local.telemetry_resources.messages] : []
            content {
              requests = resources.value.requests
              limits   = resources.value.limits
            }
          }

          dynamic "volume_mount" {
            for_each = var.telemetry.enabled ? [1] : []
            content {
              name       = "http-telemetry"
              mount_path = "/opt/qatu-telemetry"
              read_only  = true
            }
          }

          env {
            name  = "PORT"
            value = tostring(var.ports.messages)
          }

          env {
            name  = "CORS_ORIGINS"
            value = var.cors_origins
          }

          env {
            name = "DATABASE_URL"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.qatu_secrets.metadata[0].name
                key  = "MESSAGES_DATABASE_URL"
              }
            }
          }

          env {
            name = "JWT_SECRET"
            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.qatu_secrets.metadata[0].name
                key  = "JWT_SECRET"
              }
            }
          }

          liveness_probe {
            tcp_socket {
              port = var.ports.messages
            }
            initial_delay_seconds = 20
            period_seconds        = 10
          }

          readiness_probe {
            http_get {
              path = "/health"
              port = var.ports.messages
            }
            initial_delay_seconds = 10
            period_seconds        = 5
          }
        }
      }
    }
  }

  depends_on = [kubernetes_deployment_v1.messages_db]
}

resource "kubernetes_deployment_v1" "frontend" {
  metadata {
    name      = "frontend"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "frontend", tier = "frontend" })
  }

  spec {
    replicas = var.replicas.frontend

    selector {
      match_labels = {
        app       = "qatu"
        component = "frontend"
      }
    }

    template {
      metadata {
        annotations = local.telemetry_annotations
        labels      = merge(local.common_labels, { component = "frontend", tier = "frontend" })
      }

      spec {
        dynamic "volume" {
          for_each = kubernetes_config_map_v1.http_telemetry[*].metadata[0].name
          content {
            name = "http-telemetry"
            config_map {
              name = volume.value
            }
          }
        }

        dynamic "image_pull_secrets" {
          for_each = local.use_registry_secret ? [1] : []
          content {
            name = kubernetes_secret_v1.gitlab_registry[0].metadata[0].name
          }
        }

        container {
          name              = "frontend"
          image             = var.images.frontend
          image_pull_policy = var.image_pull_policy

          port {
            container_port = var.ports.frontend
            protocol       = "TCP"
          }

          dynamic "port" {
            for_each = var.telemetry.enabled ? [var.telemetry.metrics_port] : []
            content {
              name           = "qatu-metrics"
              container_port = port.value
            }
          }

          dynamic "env" {
            for_each = var.telemetry.enabled ? merge(local.telemetry_env, {
              OTEL_SERVICE_NAME     = "qatu-frontend"
              QATU_INTERNAL_API_URL = "http://api:${var.ports.api}"
            }) : {}
            content {
              name  = env.key
              value = env.value
            }
          }

          dynamic "resources" {
            for_each = var.telemetry.enabled ? [local.telemetry_resources.frontend] : []
            content {
              requests = resources.value.requests
              limits   = resources.value.limits
            }
          }

          dynamic "volume_mount" {
            for_each = var.telemetry.enabled ? [1] : []
            content {
              name       = "http-telemetry"
              mount_path = "/opt/qatu-telemetry"
              read_only  = true
            }
          }

          env {
            name  = "HOSTNAME"
            value = "0.0.0.0"
          }

          env {
            name  = "PORT"
            value = tostring(var.ports.frontend)
          }

          env {
            name  = "NEXT_PUBLIC_API_URL"
            value = trimsuffix(var.routes.api, "/")
          }

          env {
            name  = "NEXT_PUBLIC_MESSAGES_URL"
            value = var.routes.messages
          }

          liveness_probe {
            http_get {
              path = "/"
              port = var.ports.frontend
            }
            initial_delay_seconds = 30
            period_seconds        = 10
          }

          readiness_probe {
            http_get {
              path = "/"
              port = var.ports.frontend
            }
            initial_delay_seconds = 10
            period_seconds        = 5
          }
        }
      }
    }
  }

  depends_on = [
    kubernetes_deployment_v1.api,
    kubernetes_deployment_v1.messages,
  ]
}

resource "kubernetes_deployment_v1" "proxy" {
  metadata {
    name      = "proxy"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "proxy", tier = "gateway" })
  }

  spec {
    replicas = var.replicas.proxy

    strategy {
      type = "Recreate"
    }

    selector {
      match_labels = {
        app       = "qatu"
        component = "proxy"
      }
    }

    template {
      metadata {
        annotations = {
          "qatu/proxy-config-hash" = sha256(kubernetes_config_map_v1.proxy_config.data["default.conf.template"])
        }
        labels = merge(local.common_labels, { component = "proxy", tier = "gateway" })
      }

      spec {
        container {
          name  = "proxy"
          image = var.images.proxy

          port {
            container_port = var.ports.proxy_http
            protocol       = "TCP"
          }

          volume_mount {
            name       = "proxy-cm0"
            mount_path = "/etc/nginx/templates/default.conf.template"
            sub_path   = "default.conf.template"
            read_only  = true
          }

          liveness_probe {
            tcp_socket {
              port = var.ports.proxy_http
            }
            initial_delay_seconds = 10
            period_seconds        = 10
          }

          readiness_probe {
            tcp_socket {
              port = var.ports.proxy_http
            }
            initial_delay_seconds = 5
            period_seconds        = 5
          }
        }

        volume {
          name = "proxy-cm0"
          config_map {
            name = kubernetes_config_map_v1.proxy_config.metadata[0].name
            items {
              key  = "default.conf.template"
              path = "default.conf.template"
            }
          }
        }
      }
    }
  }

  depends_on = [kubernetes_deployment_v1.frontend]
}

