resource "kubernetes_service_v1" "api_db" {
  metadata {
    name      = "api-db"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "api-db" })
  }

  spec {
    selector = {
      app       = "qatu"
      component = "api-db"
    }

    port {
      name        = "postgres"
      port        = var.ports.postgres
      target_port = var.ports.postgres
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service_v1" "messages_db" {
  metadata {
    name      = "messages-db"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "messages-db" })
  }

  spec {
    selector = {
      app       = "qatu"
      component = "messages-db"
    }

    port {
      name        = "postgres"
      port        = var.ports.postgres
      target_port = var.ports.postgres
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service_v1" "api" {
  metadata {
    name      = "api"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "api" })
  }

  spec {
    selector = {
      app       = "qatu"
      component = "api"
    }

    port {
      name        = "http"
      port        = var.ports.api
      target_port = var.ports.api
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service_v1" "messages" {
  metadata {
    name      = "messages"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "messages" })
  }

  spec {
    selector = {
      app       = "qatu"
      component = "messages"
    }

    port {
      name        = "http"
      port        = var.ports.messages
      target_port = var.ports.messages
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service_v1" "frontend" {
  metadata {
    name      = "frontend"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "frontend" })
  }

  spec {
    selector = {
      app       = "qatu"
      component = "frontend"
    }

    port {
      name        = "http"
      port        = var.ports.frontend
      target_port = var.ports.frontend
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service_v1" "proxy" {
  metadata {
    name      = "proxy"
    namespace = kubernetes_namespace_v1.qatu.metadata[0].name
    labels    = merge(local.common_labels, { component = "proxy" })
  }

  spec {
    selector = {
      app       = "qatu"
      component = "proxy"
    }

    port {
      name        = "http"
      port        = var.ports.proxy_http
      target_port = var.ports.proxy_http
      node_port   = var.ports.proxy_node_port
      protocol    = "TCP"
    }

    type = "NodePort"
  }
}

