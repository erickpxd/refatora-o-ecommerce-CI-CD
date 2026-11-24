output "namespace" {
  description = "Namespace Kubernetes provisionado para a aplicação Qatu."
  value       = kubernetes_namespace_v1.qatu.metadata[0].name
}

output "deployments" {
  description = "Deployments criados e suas respectivas imagens."
  value = {
    frontend    = { name = kubernetes_deployment_v1.frontend.metadata[0].name, image = var.images.frontend }
    api         = { name = kubernetes_deployment_v1.api.metadata[0].name, image = var.images.api }
    messages    = { name = kubernetes_deployment_v1.messages.metadata[0].name, image = var.images.messages }
    api_db      = { name = kubernetes_deployment_v1.api_db.metadata[0].name, image = var.images.postgres }
    messages_db = { name = kubernetes_deployment_v1.messages_db.metadata[0].name, image = var.images.postgres }
    proxy       = { name = kubernetes_deployment_v1.proxy.metadata[0].name, image = var.images.proxy }
  }
}

output "services" {
  description = "Serviços internos ClusterIP e NodePort para integração e monitoramento."
  value = {
    frontend = {
      name       = kubernetes_service_v1.frontend.metadata[0].name
      cluster_ip = kubernetes_service_v1.frontend.spec[0].cluster_ip
      port       = var.ports.frontend
    }
    api = {
      name       = kubernetes_service_v1.api.metadata[0].name
      cluster_ip = kubernetes_service_v1.api.spec[0].cluster_ip
      port       = var.ports.api
    }
    messages = {
      name       = kubernetes_service_v1.messages.metadata[0].name
      cluster_ip = kubernetes_service_v1.messages.spec[0].cluster_ip
      port       = var.ports.messages
    }
    api_db = {
      name       = kubernetes_service_v1.api_db.metadata[0].name
      cluster_ip = kubernetes_service_v1.api_db.spec[0].cluster_ip
      port       = var.ports.postgres
    }
    messages_db = {
      name       = kubernetes_service_v1.messages_db.metadata[0].name
      cluster_ip = kubernetes_service_v1.messages_db.spec[0].cluster_ip
      port       = var.ports.postgres
    }
    proxy = {
      name       = kubernetes_service_v1.proxy.metadata[0].name
      cluster_ip = kubernetes_service_v1.proxy.spec[0].cluster_ip
      port       = var.ports.proxy_http
      node_port  = var.ports.proxy_node_port
    }
  }
}

output "routes" {
  description = "Rotas configuradas no Nginx proxy."
  value       = var.routes
}

output "proxy_node_port" {
  description = "Porta NodePort exposta no nó MicroK8s."
  value       = var.ports.proxy_node_port
}

output "monitoring_endpoints" {
  description = "Endpoints relativos para validação e healthcheck após o deploy."
  value = {
    frontend     = ":${var.ports.proxy_node_port}${var.routes.frontend}"
    api_products = ":${var.ports.proxy_node_port}${trimsuffix(var.routes.api, "/")}/products/all"
    api_docs     = ":${var.ports.proxy_node_port}${trimsuffix(var.routes.api, "/")}/api/docs"
  }
}

