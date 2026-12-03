terraform {
  required_version = ">= 1.6.0"

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.33"
    }
  }
}

provider "kubernetes" {
  config_path    = pathexpand(var.kubeconfig_path)
  config_context = var.kubeconfig_context
}

locals {
  mailpit          = var.email.smarthost == ""
  config_variables = {
    ports                   = var.ports
    app_namespace           = var.app_namespace
    app_metrics_path        = var.app_metrics_path
    kubelet_metrics_path    = var.kubelet_metrics_path
    kubelet_skip_tls_verify = var.kubelet_skip_tls_verify
    smtp_host               = local.mailpit ? "mailpit:${var.ports.mail_smtp}" : var.email.smarthost
    smtp_tls                = local.mailpit ? false : var.email.require_tls
    email                   = merge(var.email, { username = local.mailpit ? "" : var.email.username })
  }

  services = {
    collector = {
      image = "otel/opentelemetry-collector:0.123.0"
      args  = ["--config=/etc/qatu/collector.yaml"]
      ports = { otlp = var.ports.collector }
      files = { "collector.yaml" = templatefile("${path.module}/config/collector.yaml.tftpl", local.config_variables) }
    }
    prometheus = {
      image = "prom/prometheus:v3.3.0"
      args  = [
        "--config.file=/etc/qatu/prometheus.yaml", "--storage.tsdb.path=/prometheus",
        "--storage.tsdb.retention.time=3d", "--storage.tsdb.retention.size=2GB",
        "--web.listen-address=0.0.0.0:${var.ports.prometheus}",
      ]
      ports = { http = var.ports.prometheus }
      ready = "/-/ready"
      files = {
        "prometheus.yaml" = templatefile("${path.module}/config/prometheus.yaml.tftpl", local.config_variables)
        "alerts.yaml"     = templatefile("${path.module}/config/alerts.yaml.tftpl", local.config_variables)
      }
      disk = { path = "/prometheus", size = "3Gi", gid = 65534 }
    }
    alertmanager = {
      image = "prom/alertmanager:v0.28.1"
      args  = [
        "--config.file=/etc/qatu/alertmanager.yaml", "--storage.path=/alertmanager",
        "--web.listen-address=0.0.0.0:${var.ports.alertmanager}", "--cluster.listen-address=",
      ]
      ports = { http = var.ports.alertmanager }
      ready = "/-/ready"
      files = { "alertmanager.yaml" = templatefile("${path.module}/config/alertmanager.yaml.tftpl", local.config_variables) }
      disk  = { path = "/alertmanager", size = "512Mi", gid = 65534 }
    }
    loki = {
      image = "grafana/loki:3.5.0"
      args  = ["-config.file=/etc/qatu/loki.yaml"]
      ports = { http = var.ports.loki }
      ready = "/ready"
      files = { "loki.yaml" = templatefile("${path.module}/config/loki.yaml.tftpl", local.config_variables) }
      disk  = { path = "/data", size = "3Gi", gid = 10001 }
    }
    tempo = {
      image = "grafana/tempo:2.7.2"
      args  = ["-config.file=/etc/qatu/tempo.yaml", "-target=all"]
      ports = { http = var.ports.tempo, otlp = var.ports.tempo_otlp }
      ready = "/ready"
      files = { "tempo.yaml" = templatefile("${path.module}/config/tempo.yaml.tftpl", local.config_variables) }
      disk  = { path = "/data", size = "3Gi", gid = 10001 }
    }
    grafana = {
      image = "grafana/grafana:11.6.1"
      ports = { http = var.ports.grafana }
      ready = "/api/health"
      env   = {
        GF_SERVER_HTTP_PORT                       = tostring(var.ports.grafana)
        GF_PATHS_PROVISIONING                     = "/etc/qatu"
        GF_ANALYTICS_REPORTING_ENABLED            = "false"
        GF_USERS_ALLOW_SIGN_UP                    = "false"
        GF_DASHBOARDS_DEFAULT_HOME_DASHBOARD_PATH = "/etc/qatu/content/qatu.json"
      }
      files = {
        "sources.yaml"   = templatefile("${path.module}/config/sources.yaml.tftpl", local.config_variables)
        "dashboards.yaml" = file("${path.module}/config/dashboards.yaml")
        "qatu.json"       = templatefile("${path.module}/config/qatu.json.tftpl", local.config_variables)
      }
      mounts = {
        "sources.yaml"    = "datasources/sources.yaml"
        "dashboards.yaml" = "dashboards/dashboards.yaml"
        "qatu.json"       = "content/qatu.json"
      }
      disk = { path = "/var/lib/grafana", size = "1Gi", gid = 472 }
    }
    state-metrics = {
      image = "registry.k8s.io/kube-state-metrics/kube-state-metrics:v2.15.0"
      args  = ["--port=${var.ports.state_metrics}", "--resources=deployments,nodes,pods"]
      ports = { http = var.ports.state_metrics }
    }
  }

  mail = {
    image = "axllent/mailpit:v1.24.1"
    ports = { http = var.ports.mail_ui, smtp = var.ports.mail_smtp }
    env   = {
      MP_UI_BIND_ADDR   = "0.0.0.0:${var.ports.mail_ui}"
      MP_SMTP_BIND_ADDR = "0.0.0.0:${var.ports.mail_smtp}"
      MP_MAX_MESSAGES   = "100"
    }
  }

  # Keep these objects heterogeneous so services can omit unused configuration.
  workloads = { for name in concat(keys(local.services), local.mailpit ? ["mailpit"] : []) :
    name => try(local.services[name], local.mail)
  }
}

resource "kubernetes_namespace_v1" "stack" {
  metadata {
    name = var.namespace
  }
}

resource "kubernetes_secret_v1" "grafana" {
  metadata {
    name      = "grafana-admin"
    namespace = kubernetes_namespace_v1.stack.metadata[0].name
  }
  data = { password = var.grafana_password }
}

resource "kubernetes_secret_v1" "smtp" {
  count = !local.mailpit && var.email.username != "" ? 1 : 0

  metadata {
    name      = "smtp-auth"
    namespace = kubernetes_namespace_v1.stack.metadata[0].name
  }
  data = { password = var.smtp_password }

  lifecycle {
    precondition {
      condition     = var.smtp_password != ""
      error_message = "Informe TF_VAR_smtp_password para o SMTP autenticado."
    }
  }
}

resource "kubernetes_config_map_v1" "component" {
  for_each = { for name, settings in local.workloads : name => settings if can(settings.files) }

  metadata {
    name      = each.key
    namespace = kubernetes_namespace_v1.stack.metadata[0].name
  }
  data = each.value.files
}

resource "kubernetes_persistent_volume_claim_v1" "component" {
  for_each = { for name, settings in local.workloads : name => settings.disk if can(settings.disk) }

  metadata {
    name      = each.key
    namespace = kubernetes_namespace_v1.stack.metadata[0].name
  }
  spec {
    access_modes       = ["ReadWriteOnce"]
    storage_class_name = var.storage_class

    resources {
      requests = { storage = each.value.size }
    }
  }
  wait_until_bound = false
}

resource "kubernetes_deployment_v1" "component" {
  for_each = local.workloads

  metadata {
    name      = each.key
    namespace = kubernetes_namespace_v1.stack.metadata[0].name
  }
  spec {
    replicas = 1

    strategy {
      type = "Recreate"
    }

    selector {
      match_labels = { "app.kubernetes.io/name" = each.key }
    }

    template {
      metadata {
        labels      = { "app.kubernetes.io/name" = each.key }
        annotations = {
          "qatu/config-hash" = sha256(jsonencode(try(each.value.files, {})))
        }
      }

      spec {
        service_account_name            = try(kubernetes_service_account_v1.metrics[each.key].metadata[0].name, "default")
        automount_service_account_token = contains(keys(local.metrics_rbac), each.key)

        dynamic "security_context" {
          for_each = try([each.value.disk], [])
          content {
            fs_group = security_context.value.gid
          }
        }

        container {
          name  = each.key
          image = each.value.image
          args  = try(each.value.args, null)

          dynamic "port" {
            for_each = each.value.ports
            content {
              name           = port.key
              container_port = port.value
            }
          }

          dynamic "env" {
            for_each = try(each.value.env, {})
            content {
              name  = env.key
              value = env.value
            }
          }

          dynamic "env" {
            for_each = each.key == "grafana" ? [1] : []
            content {
              name = "GF_SECURITY_ADMIN_PASSWORD"
              value_from {
                secret_key_ref {
                  name = kubernetes_secret_v1.grafana.metadata[0].name
                  key  = "password"
                }
              }
            }
          }

          dynamic "readiness_probe" {
            for_each = try([each.value.ready], [])
            content {
              http_get {
                path = readiness_probe.value
                port = "http"
              }
              period_seconds = 5
            }
          }

          dynamic "volume_mount" {
            for_each = try(each.value.files, null) != null ? [1] : []
            content {
              name       = "config"
              mount_path = "/etc/qatu"
              read_only  = true
            }
          }

          dynamic "volume_mount" {
            for_each = try([each.value.disk], [])
            content {
              name       = "data"
              mount_path = volume_mount.value.path
            }
          }

          dynamic "volume_mount" {
            for_each = each.key == "alertmanager" ? kubernetes_secret_v1.smtp[*].metadata[0].name : []
            content {
              name       = "smtp"
              mount_path = "/etc/qatu-smtp"
              read_only  = true
            }
          }

          resources {
            requests = { cpu = "50m", memory = "64Mi" }
            limits   = { cpu = "1", memory = each.key == "collector" ? "256Mi" : "768Mi" }
          }
        }

        dynamic "volume" {
          for_each = try(each.value.files, null) != null ? [kubernetes_config_map_v1.component[each.key]] : []
          content {
            name = "config"
            config_map {
              name = volume.value.metadata[0].name

              dynamic "items" {
                for_each = try(each.value.mounts, {})
                content {
                  key  = items.key
                  path = items.value
                }
              }
            }
          }
        }

        dynamic "volume" {
          for_each = try([each.value.disk], [])
          content {
            name = "data"
            persistent_volume_claim {
              claim_name = kubernetes_persistent_volume_claim_v1.component[each.key].metadata[0].name
            }
          }
        }

        dynamic "volume" {
          for_each = each.key == "alertmanager" ? kubernetes_secret_v1.smtp[*].metadata[0].name : []
          content {
            name = "smtp"
            secret {
              secret_name = volume.value
            }
          }
        }
      }
    }
  }
}

resource "kubernetes_service_v1" "component" {
  for_each = local.workloads

  metadata {
    name      = each.key
    namespace = kubernetes_namespace_v1.stack.metadata[0].name
  }
  spec {
    selector = { "app.kubernetes.io/name" = each.key }

    dynamic "port" {
      for_each = each.value.ports
      content {
        name        = port.key
        port        = port.value
        target_port = port.key
      }
    }
  }
}
