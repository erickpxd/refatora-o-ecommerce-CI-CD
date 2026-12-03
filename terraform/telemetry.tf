variable "telemetry" {
  description = "Configuração de aplicação retornada por observability/application_telemetry."
  type        = object({
    enabled       = optional(bool, false)
    otlp_endpoint = optional(string, "http://collector.qatu-observability.svc:4318")
    metrics_port  = optional(number, 9464)
    metrics_path  = optional(string, "/metrics")
    resources = optional(map(object({
      requests = map(string)
      limits   = map(string)
    })), {})
  })
  default = {}

  validation {
    condition     = can(regex("^/[a-zA-Z0-9/_-]+$", var.telemetry.metrics_path))
    error_message = "Use uma rota absoluta simples para as métricas."
  }
}

locals {
  default_telemetry_resources = {
    requests = { cpu = "100m", memory = "128Mi" }
    limits   = { cpu = "500m", memory = "512Mi" }
  }
  telemetry_resources = merge({
    frontend = local.default_telemetry_resources
    api      = local.default_telemetry_resources
    messages = local.default_telemetry_resources
  }, var.telemetry.resources)

  telemetry_source = "${path.module}/../observability/runtime/http-telemetry.cjs"
  telemetry_env    = {
    QATU_TELEMETRY_PRELOAD      = "/opt/qatu-telemetry/http-telemetry.cjs"
    OTEL_EXPORTER_OTLP_ENDPOINT = var.telemetry.otlp_endpoint
    QATU_METRICS_PORT           = tostring(var.telemetry.metrics_port)
    QATU_METRICS_PATH           = var.telemetry.metrics_path
  }
  telemetry_annotations = var.telemetry.enabled ? {
    "qatu/telemetry-hash" = filesha256(local.telemetry_source)
  } : {}
}

resource "kubernetes_config_map_v1" "http_telemetry" {
  count = var.telemetry.enabled ? 1 : 0

  metadata {
    name      = "http-telemetry"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
  }

  data = { "http-telemetry.cjs" = file(local.telemetry_source) }
}
