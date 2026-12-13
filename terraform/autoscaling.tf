variable "autoscaling" {
  description = "HPA por CPU para API e frontend; requests definem a base da porcentagem."
  type = map(object({
    min_replicas           = number
    max_replicas           = number
    target_cpu_utilization = number
  }))
  default = {
    api      = { min_replicas = 1, max_replicas = 3, target_cpu_utilization = 60 }
    frontend = { min_replicas = 1, max_replicas = 3, target_cpu_utilization = 60 }
  }
  validation {
    condition = toset(keys(var.autoscaling)) == toset(["api", "frontend"]) && alltrue([
      for config in values(var.autoscaling) :
      config.min_replicas >= 1 && config.min_replicas == floor(config.min_replicas) &&
      config.max_replicas >= config.min_replicas && config.max_replicas == floor(config.max_replicas) &&
      config.target_cpu_utilization >= 1 && config.target_cpu_utilization <= 100
    ])
    error_message = "Configure api e frontend com réplicas inteiras (1 <= min <= max) e alvo de CPU entre 1 e 100."
  }
}

variable "app_resources" {
  description = "Requests para scheduling e HPA; limits para limitar uso de cada container."
  type = map(object({
    cpu_request    = string
    cpu_limit      = string
    memory_request = string
    memory_limit   = string
  }))
  default = {
    api      = { cpu_request = "100m", cpu_limit = "500m", memory_request = "192Mi", memory_limit = "512Mi" }
    frontend = { cpu_request = "100m", cpu_limit = "500m", memory_request = "128Mi", memory_limit = "512Mi" }
  }
  validation {
    condition     = toset(keys(var.app_resources)) == toset(["api", "frontend"])
    error_message = "Defina requests e limits para api e frontend."
  }
}

resource "kubernetes_horizontal_pod_autoscaler_v2" "application" {
  for_each = var.autoscaling
  metadata {
    name      = each.key
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = each.key })
  }
  spec {
    min_replicas = each.value.min_replicas
    max_replicas = each.value.max_replicas
    scale_target_ref {
      api_version = "apps/v1"
      kind        = "Deployment"
      name        = each.key
    }
    metric {
      type = "Resource"
      resource {
        name = "cpu"
        target {
          type                = "Utilization"
          average_utilization = each.value.target_cpu_utilization
        }
      }
    }
    behavior {
      scale_up {
        stabilization_window_seconds = 0
        select_policy                = "Max"
        policy {
          type           = "Pods"
          value          = 1
          period_seconds = 30
        }
      }
      scale_down {
        stabilization_window_seconds = 120
        select_policy                = "Min"
        policy {
          type           = "Pods"
          value          = 1
          period_seconds = 60
        }
      }
    }
  }
  depends_on = [kubernetes_deployment_v1.api, kubernetes_deployment_v1.frontend]
}

output "autoscaling" {
  description = "Políticas de HPA aplicadas."
  value       = var.autoscaling
}
