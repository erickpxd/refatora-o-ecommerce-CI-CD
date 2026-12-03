variable "kubeconfig_path" {
  type    = string
  default = "~/.kube/config"
}

variable "kubeconfig_context" {
  type    = string
  default = null
}

variable "namespace" {
  type    = string
  default = "qatu-observability"
}

variable "app_namespace" {
  type    = string
  default = "qatu"
  validation {
    condition     = can(regex("^[a-z0-9]([a-z0-9-]*[a-z0-9])?$", var.app_namespace))
    error_message = "Informe um nome válido de namespace."
  }
}

variable "storage_class" {
  type    = string
  default = "microk8s-hostpath"
}

variable "ports" {
  type = object({
    grafana       = number
    prometheus    = number
    alertmanager  = number
    loki          = number
    tempo         = number
    tempo_otlp    = number
    collector     = number
    state_metrics = number
    mail_ui       = number
    mail_smtp     = number
  })
  default = {
    grafana       = 3000
    prometheus    = 9090
    alertmanager  = 9093
    loki          = 3100
    tempo         = 3200
    tempo_otlp    = 4317
    collector     = 4318
    state_metrics = 8080
    mail_ui       = 8025
    mail_smtp     = 1025
  }
}

variable "kubelet_metrics_path" {
  type    = string
  default = "/metrics/cadvisor"
}

variable "app_metrics_path" {
  type    = string
  default = "/metrics"
}

variable "kubelet_skip_tls_verify" {
  description = "Permite o certificado local do kubelet em laboratório. Configure certificados confiáveis fora do lab."
  type        = bool
  default     = true
}

variable "grafana_password" {
  type      = string
  sensitive = true
  validation {
    condition     = length(var.grafana_password) >= 12
    error_message = "Use uma senha de pelo menos 12 caracteres."
  }
}

variable "email" {
  description = "SMTP externo opcional. O padrão usa a caixa de demonstração Mailpit."
  type = object({
    to          = optional(string, "equipe@qatu.example")
    from        = optional(string, "alertas@qatu.example")
    smarthost   = optional(string, "")
    username    = optional(string, "")
    require_tls = optional(bool, true)
  })
  default = {}
}

variable "smtp_password" {
  type      = string
  sensitive = true
  default   = ""
}
