terraform {
  required_version = ">= 1.6.0"

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.33"
    }
  }

  backend "kubernetes" {
    secret_suffix = "qatu-state"
    namespace     = "kube-system"
    config_path   = "~/.kube/config"
  }
}
