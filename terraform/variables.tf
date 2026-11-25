variable "kubeconfig_path" {
  description = "Caminho do arquivo kubeconfig utilizado pelo Terraform para conectar ao MicroK8s."
  type        = string
  default     = "~/.kube/config"
}

variable "kubeconfig_context" {
  description = "Contexto opcional do kubeconfig (vazio usa o contexto padrão)."
  type        = string
  default     = ""
}

variable "namespace" {
  description = "Namespace dedicado para os recursos da plataforma Qatu no MicroK8s."
  type        = string
  default     = "qatu"
}

variable "storage_class_name" {
  description = "StorageClass do MicroK8s usada pelos volumes persistentes dos bancos."
  type        = string
  default     = "microk8s-hostpath"
}

variable "db_storage_size" {
  description = "Tamanho dos PersistentVolumeClaims para os bancos PostgreSQL."
  type        = string
  default     = "1Gi"
}

variable "image_pull_policy" {
  description = "Política de pull para as imagens da aplicação (Always garante busca da última imagem no Registry)."
  type        = string
  default     = "Always"
}

variable "image_pull_secret_name" {
  description = "Nome do Secret docker-registry usado para autenticar no GitLab Container Registry privado."
  type        = string
  default     = "gitlab-registry-auth"
}

variable "registry_server" {
  description = "Endereço do Container Registry do GitLab."
  type        = string
  default     = "registry.gitlab.com"
}

variable "registry_username" {
  description = "Usuário do Deploy Token ou conta com permissão read_registry no GitLab Container Registry."
  type        = string
  sensitive   = true
  default     = ""
}

variable "registry_password" {
  description = "Token/senha do GitLab Container Registry para criação do imagePullSecret."
  type        = string
  sensitive   = true
  default     = ""
}

variable "images" {
  description = "Imagens Docker utilizadas pelos serviços FrontEnd, BackEnd, Mensagens, PostgreSQL e Proxy."
  type = object({
    frontend = string
    api      = string
    messages = string
    postgres = string
    proxy    = string
  })
  default = {
    frontend = "registry.gitlab.com/jala-university1/cohort-3/pt.cssa-366.ga.t2.26.m3/sa/quarteto-barbudo/backend:latest"
    api      = "registry.gitlab.com/jala-university1/cohort-3/pt.cssa-366.ga.t2.26.m3/sa/quarteto-barbudo/frontend:latest"
    messages = "registry.gitlab.com/jala-university1/cohort-3/pt.cssa-366.ga.t2.26.m3/sa/quarteto-barbudo/nginx:latest"
    postgres = "postgres:15-alpine"
    proxy    = "nginx:alpine"
  }
}

variable "ports" {
  description = "Portas internas dos containers/services e NodePort externo do proxy."
  type = object({
    frontend        = number
    api             = number
    messages        = number
    postgres        = number
    proxy_http      = number
    proxy_node_port = number
  })
  default = {
    frontend        = 3001
    api             = 3000
    messages        = 3002
    postgres        = 5432
    proxy_http      = 80
    proxy_node_port = 30080
  }
}

variable "routes" {
  description = "Rotas HTTP configuradas no proxy reverso Nginx para FrontEnd, API e Mensagens."
  type = object({
    frontend = string
    api      = string
    messages = string
  })
  default = {
    frontend = "/"
    api      = "/api/"
    messages = "/api/messages"
  }
}

variable "replicas" {
  description = "Número de réplicas dos workloads de aplicação e proxy."
  type = object({
    frontend = number
    api      = number
    messages = number
    proxy    = number
  })
  default = {
    frontend = 1
    api      = 1
    messages = 1
    proxy    = 1
  }
}

variable "cors_origins" {
  description = "Origens CORS aceitas pela API e pelo microsserviço de mensagens."
  type        = string
  default     = "http://localhost,http://localhost:3001,http://192.168.15.143:30080"
}

variable "feature_new_checkout" {
  description = "Feature flag repassada ao serviço Qatu API."
  type        = string
  default     = "false"
}

variable "api_postgres_db" {
  description = "Nome do banco PostgreSQL da Qatu API."
  type        = string
  default     = "qatu"
}

variable "api_postgres_user" {
  description = "Usuário do banco PostgreSQL da Qatu API."
  type        = string
  default     = "qatu"
}

variable "api_postgres_password" {
  description = "Senha do banco PostgreSQL da Qatu API (sobrescrever via TF_VAR_api_postgres_password em produção)."
  type        = string
  sensitive   = true
  default     = "qatu_dev_password"
}

variable "messages_postgres_db" {
  description = "Nome do banco PostgreSQL do Qatu Mensagens."
  type        = string
  default     = "qatu_messages"
}

variable "messages_postgres_user" {
  description = "Usuário do banco PostgreSQL do Qatu Mensagens."
  type        = string
  default     = "qatu_messages"
}

variable "messages_postgres_password" {
  description = "Senha do banco PostgreSQL do Qatu Mensagens (sobrescrever via TF_VAR_messages_postgres_password em produção)."
  type        = string
  sensitive   = true
  default     = "qatu_messages_dev"
}

variable "jwt_secret" {
  description = "Segredo JWT compartilhado entre Qatu API e Qatu Mensagens (sobrescrever via TF_VAR_jwt_secret em produção)."
  type        = string
  sensitive   = true
  default     = "qatu-local-secret"
}

