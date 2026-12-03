locals {
  metrics_rbac = {
    prometheus = [
      { resources = ["pods", "nodes"], verbs = ["get", "list", "watch"] },
      { resources = ["nodes/metrics"], verbs = ["get"] },
    ]
    state-metrics = [
      { resources = ["nodes", "pods"], verbs = ["list", "watch"] },
    ]
  }
}

resource "kubernetes_service_account_v1" "metrics" {
  for_each = local.metrics_rbac

  metadata {
    name      = each.key
    namespace = kubernetes_namespace_v1.stack.metadata[0].name
  }
}

resource "kubernetes_cluster_role_v1" "metrics" {
  for_each = local.metrics_rbac

  metadata {
    name = "${var.namespace}-${each.key}"
  }

  dynamic "rule" {
    for_each = each.value
    content {
      api_groups = [""]
      resources  = rule.value.resources
      verbs      = rule.value.verbs
    }
  }

  dynamic "rule" {
    for_each = each.key == "state-metrics" ? [1] : []
    content {
      api_groups = ["apps"]
      resources  = ["deployments"]
      verbs      = ["list", "watch"]
    }
  }
}

resource "kubernetes_cluster_role_binding_v1" "metrics" {
  for_each = local.metrics_rbac

  metadata {
    name = "${var.namespace}-${each.key}"
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "ClusterRole"
    name      = kubernetes_cluster_role_v1.metrics[each.key].metadata[0].name
  }

  subject {
    kind      = "ServiceAccount"
    name      = kubernetes_service_account_v1.metrics[each.key].metadata[0].name
    namespace = kubernetes_namespace_v1.stack.metadata[0].name
  }
}
