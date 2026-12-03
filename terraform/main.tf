resource "kubernetes_namespace_v1" "qatu" {
  metadata {
    name = var.namespace
    labels = {
      app        = "qatu"
      managed-by = "terraform"
    }
  }
}

resource "kubernetes_secret_v1" "qatu_secrets" {
  metadata {
    name      = "qatu-secrets"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels = {
      app        = "qatu"
      managed-by = "terraform"
    }
  }

  data = {
    API_POSTGRES_PASSWORD      = var.api_postgres_password
    MESSAGES_POSTGRES_PASSWORD = var.messages_postgres_password
    API_DATABASE_URL           = "postgresql://${var.api_postgres_user}:${var.api_postgres_password}@api-db:${var.ports.postgres}/${var.api_postgres_db}"
    MESSAGES_DATABASE_URL      = "postgresql://${var.messages_postgres_user}:${var.messages_postgres_password}@messages-db:${var.ports.postgres}/${var.messages_postgres_db}"
    JWT_SECRET                 = var.jwt_secret
  }

  type = "Opaque"
}

resource "kubernetes_secret_v1" "gitlab_registry" {
  count = var.registry_username != "" && var.registry_password != "" ? 1 : 0

  metadata {
    name      = var.image_pull_secret_name
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels = {
      app        = "qatu"
      managed-by = "terraform"
    }
  }

  data = {
    ".dockerconfigjson" = jsonencode({
      auths = {
        (var.registry_server) = {
          username = var.registry_username
          password = var.registry_password
          auth     = base64encode("${var.registry_username}:${var.registry_password}")
        }
      }
    })
  }

  type = "kubernetes.io/dockerconfigjson"
}

resource "kubernetes_persistent_volume_claim_v1" "api_pgdata" {
  metadata {
    name      = "api-pgdata"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels = {
      app        = "qatu"
      component  = "api-db"
      managed-by = "terraform"
    }
  }

  spec {
    access_modes       = ["ReadWriteOnce"]
    storage_class_name = var.storage_class_name

    resources {
      requests = {
        storage = var.db_storage_size
      }
    }
  }

  wait_until_bound = false
}

resource "kubernetes_persistent_volume_claim_v1" "messages_pgdata" {
  metadata {
    name      = "messages-pgdata"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels = {
      app        = "qatu"
      component  = "messages-db"
      managed-by = "terraform"
    }
  }

  spec {
    access_modes       = ["ReadWriteOnce"]
    storage_class_name = var.storage_class_name

    resources {
      requests = {
        storage = var.db_storage_size
      }
    }
  }

  wait_until_bound = false
}

resource "kubernetes_config_map_v1" "proxy_config" {
  metadata {
    name      = "proxy-cm0"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels = {
      app        = "qatu"
      component  = "proxy"
      managed-by = "terraform"
    }
  }

  data = {
    "default.conf.template" = <<-EOT
      upstream frontend_upstream {
          server frontend:${var.ports.frontend};
      }

      upstream api_upstream {
          server api:${var.ports.api};
      }

      upstream messages_upstream {
          server messages:${var.ports.messages};
      }

      server {
          listen ${var.ports.proxy_http};
          server_name _;

          location ${var.routes.frontend} {
              proxy_pass http://frontend_upstream;
              proxy_set_header Host $host;
              proxy_set_header X-Real-IP $remote_addr;
              proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
              proxy_set_header X-Forwarded-Proto $scheme;
          }

          location = ${var.routes.messages} {
              proxy_pass http://messages_upstream/messages;
              proxy_set_header Authorization $http_authorization;
              proxy_set_header Host $host;
              proxy_set_header X-Real-IP $remote_addr;
              proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
              proxy_set_header X-Forwarded-Proto $scheme;
          }

          location ${trimsuffix(var.routes.messages, "/")}/ {
              proxy_pass http://messages_upstream/messages/;
              proxy_set_header Authorization $http_authorization;
              proxy_set_header Host $host;
              proxy_set_header X-Real-IP $remote_addr;
              proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
              proxy_set_header X-Forwarded-Proto $scheme;
          }

      %{ if var.telemetry.enabled ~}
          location = ${trimsuffix(var.routes.api, "/")}/products/all {
              proxy_pass http://frontend_upstream/api/products/all;
              proxy_set_header Host $host;
              proxy_set_header X-Real-IP $remote_addr;
              proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
              proxy_set_header X-Forwarded-Proto $scheme;
              proxy_set_header traceparent "";
          }
      %{ endif ~}
          location ${var.routes.api} {
              proxy_pass http://api_upstream/;
      %{ if var.telemetry.enabled ~}
              proxy_set_header traceparent "";
      %{ endif ~}
              proxy_set_header Authorization $http_authorization;
              proxy_set_header Host $host;
              proxy_set_header X-Real-IP $remote_addr;
              proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
              proxy_set_header X-Forwarded-Proto $scheme;
          }
      }
    EOT
  }
}

