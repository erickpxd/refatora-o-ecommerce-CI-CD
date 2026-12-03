output "application_telemetry" {
  value = {
    enabled       = true
    otlp_endpoint = "http://collector.${var.namespace}.svc:${var.ports.collector}"
    metrics_path  = var.app_metrics_path
  }
}

output "service_urls" {
  value = { for name, settings in local.workloads :
    name => "http://${name}.${var.namespace}.svc:${try(settings.ports.http, settings.ports.otlp)}"
  }
}

output "grafana_dashboard" {
  value = "kubectl -n ${var.namespace} port-forward svc/grafana 3000:${var.ports.grafana}  # /d/qatu-overview"
}

output "alert_notification" {
  value = {
    receiver                  = var.email.to
    mailpit_port_forward      = local.mailpit ? "kubectl -n ${var.namespace} port-forward svc/mailpit 8025:${var.ports.mail_ui}" : null
    alertmanager_port_forward = "kubectl -n ${var.namespace} port-forward svc/alertmanager 9093:${var.ports.alertmanager}"
  }
}
