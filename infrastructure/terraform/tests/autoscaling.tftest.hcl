mock_provider "kubernetes" {}

run "autoscaling_contract" {
  command = plan

  assert {
    condition = alltrue([
      for name in ["api", "frontend"] :
      kubernetes_horizontal_pod_autoscaler_v2.application[name].spec[0].scale_target_ref[0].name == name &&
      kubernetes_horizontal_pod_autoscaler_v2.application[name].spec[0].min_replicas == 1 &&
      kubernetes_horizontal_pod_autoscaler_v2.application[name].spec[0].max_replicas == 3 &&
      kubernetes_horizontal_pod_autoscaler_v2.application[name].spec[0].metric[0].resource[0].target[0].average_utilization == 60
    ])
    error_message = "API e frontend precisam de HPA 1-3 com alvo de CPU de 60%."
  }

  assert {
    condition = (
      kubernetes_deployment_v1.api.spec[0].template[0].spec[0].container[0].resources[0].requests["cpu"] == "100m" &&
      kubernetes_deployment_v1.api.spec[0].template[0].spec[0].container[0].resources[0].requests["memory"] == "192Mi" &&
      kubernetes_deployment_v1.frontend.spec[0].template[0].spec[0].container[0].resources[0].requests["cpu"] == "100m" &&
      kubernetes_deployment_v1.frontend.spec[0].template[0].spec[0].container[0].resources[0].requests["memory"] == "128Mi"
    )
    error_message = "O HPA depende de CPU e memória requests definidos nos dois deployments (API 100m/192Mi, frontend 100m/128Mi)."
  }
}

run "reject_invalid_bounds" {
  command = plan
  variables {
    autoscaling = {
      api      = { min_replicas = 3, max_replicas = 1, target_cpu_utilization = 60 }
      frontend = { min_replicas = 1, max_replicas = 3, target_cpu_utilization = 60 }
    }
  }
  expect_failures = [var.autoscaling]
}
