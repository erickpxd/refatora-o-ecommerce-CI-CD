# Qatu Infra

Infraestrutura local e provisionamento IaC (Terraform + MicroK8s) dos quatro repositórios Qatu.

## Repositórios esperados

Mantenha os clones como irmãos para o build local:

```text
quarteto-barbudo/
├── qatu-api/
├── qatu-app/
├── qatu-infra/
└── qatu-mensagens/
```

> Nesta cópia local de trabalho, os diretórios `frontend`, `backend` e `nginx` correspondem, respectivamente, aos projetos **Qatu API** (`qatu-api`), **Qatu App** (`qatu-app`) e **Qatu Mensagens** (`qatu-mensagens`).

## Desenvolvimento local (Docker Compose)

```bash
cp env/dev.env.example env/dev.env
docker compose --env-file env/dev.env -f docker-compose.dev.yml up -d --build
```

Serviços disponíveis:

- aplicação: `http://localhost`;
- API principal: `http://localhost/api`;
- mensagens: `http://localhost/api/messages`;
- API direta: `http://localhost:3000`;
- mensagens direto: `http://localhost:3002`.

Os serviços `qatu-api` e `qatu-mensagens` usam bancos PostgreSQL separados.
O mesmo `JWT_SECRET` é usado para que `qatu-mensagens` valide os tokens JWT emitidos pela API.

## Provisionamento MicroK8s com Terraform (`terraform/`)

A configuração IaC em `terraform/` provisiona toda a stack no namespace dedicado `qatu` usando o provider `hashicorp/kubernetes` e backend de estado armazenado no próprio cluster (`backend "kubernetes"` em `kube-system`):

- `terraform/versions.tf` e `terraform/providers.tf`: versões, backend Kubernetes e conexão via `kubeconfig`.
- `terraform/variables.tf`: variáveis reutilizáveis para namespace, imagens do GitLab Container Registry, portas internas/NodePort, rotas do proxy, réplicas e credenciais.
- `terraform/main.tf`: `Namespace`, `Secret` de aplicação (`qatu-secrets`), `Secret` `docker-registry` (`gitlab-registry-auth`), `PersistentVolumeClaim`s (`api-pgdata`, `messages-pgdata`) e `ConfigMap` (`proxy-cm0`) parametrizado com rotas e portas.
- `terraform/workloads.tf`: `Deployment`s e pods de `api-db`, `messages-db`, `api`, `messages`, `frontend` e `proxy`.
- `terraform/services.tf`: `Service`s `ClusterIP` internos e `NodePort` (`30080`) no `proxy`.
- `terraform/outputs.tf`: outputs para monitoramento e integração (`namespace`, `deployments`, `services`, `routes`, `proxy_node_port`, `monitoring_endpoints`).

### Execução manual na VM MicroK8s

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Opcional: export TF_VAR_registry_username="<deploy-user>" TF_VAR_registry_password="<deploy-token>"
terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -out=tfplan
terraform apply tfplan
terraform output
```

### Verificação no cluster

```bash
microk8s kubectl get namespace,pods,deployments,services,pvc -n qatu
curl -i http://127.0.0.1:30080/
curl -i http://127.0.0.1:30080/api/products/all
```

## Pipeline CI/CD (GitLab)

- **Repositórios de aplicação (`Qatu-app`, `Qatu-api`, `Qatu-mensagens`)**:
  - `lint`: análise estática (ESLint / `next lint`).
  - `unit-tests`: geração do Prisma Client (quando aplicável) e testes unitários (`Jest`).
  - `build`: compilação da aplicação (`Next.js` / `NestJS`).
  - `package`: validação de build Docker em MRs/branches `feature/*` e publicação no **GitLab Container Registry** (`:latest` e `:$CI_COMMIT_SHORT_SHA`) na `main`.
- **Repositório `Qatu-infra`**:
  - `validate`: `docker compose config`, `nginx -t`, `terraform fmt -check` e `terraform validate`.
  - `plan`: `terraform plan` executado no runner `microk8s` da VM `barbudosserver`.
  - `deploy`: `terraform apply tfplan` aplica o plano salvo no estágio anterior; `rollout restart` puxa a última imagem do Registry e aguarda os rollouts.
  - `verify`: `terraform output`, listagem dos recursos no namespace `qatu` e testes `curl`.

### Deploy na Azure

Na `main`, os três repositórios de aplicação disparam a pipeline de infraestrutura depois de publicar a imagem. O job de disparo acompanha o resultado do deploy na Azure. As pipelines da `main` de infraestrutura continuam na fila se outra atualização chegar enquanto aguardam o runner. Com `QATU_AZURE_ENABLED=true`, a pipeline da `main` de infraestrutura envia o deploy ao runner Azure. O runner `microk8s` executa os jobs do fluxo anterior quando a opção Azure está desativada.

O projeto de infraestrutura precisa da variável protegida `QATU_AZURE_ENABLED=true` e de um runner de projeto protegido, com executor Shell e tag `qatu-azure`. As variáveis protegidas `TF_VAR_registry_username` e `TF_VAR_registry_password` devem ter acesso de leitura às três imagens. Na VM, o usuário do runner precisa de acesso ao MicroK8s e ao arquivo `~/.config/qatu/azure.tfvars.json`, que deve ficar acessível somente ao runner e conter `jwt_secret`, `api_postgres_password`, `messages_postgres_password` e `cors_origins`.

O job serializa os deployments na Azure, aplica o plano Terraform, espera pelos seis Deployments e verifica a página inicial, o catálogo e os HPAs. O job `verify:azure` também testa externamente a página inicial, o catálogo e a exigência de autenticação nas mensagens usando a URL HTTPS pública definida em `QATU_AZURE_URL`. O proxy HTTPS da VM encaminha as requisições à porta 30080 do MicroK8s.

## Atividade 2: autoscaling de API e frontend

`terraform/autoscaling.tf` define dois HPAs `autoscaling/v2`, com alvo de CPU de 60%, mínimo de 1 e máximo de 3 réplicas. Cada pod tem request de 100m de CPU (192Mi de memória na API e 128Mi no frontend, ajustados ao consumo observado em repouso na VM), limites de 500m e 512Mi. O alvo de 60% corresponde a aproximadamente 60m por pod, não a 60% da CPU total do nó.

O HPA pode adicionar uma réplica a cada 30 segundos e remover uma a cada 60 segundos, respeitando uma janela de estabilização de 120 segundos na redução. O Terraform ignora mudanças em `spec.replicas` desses dois Deployments para não desfazer decisões do HPA.

É necessário ter Metrics Server operacional. No MicroK8s, o administrador deve habilitar/verificar o addon `metrics-server`. Verifique `microk8s kubectl top pods -n qatu` antes do ensaio. CPU `<unknown>` não comprova funcionamento do autoscaling.

Validação sem cluster (Terraform >=1.7):

```bash
terraform -chdir=terraform init -backend=false
terraform -chdir=terraform fmt -check -recursive
terraform -chdir=terraform validate
terraform -chdir=terraform test
```

O pipeline executa os testes e verifica `ScalingActive` para ambos os HPAs depois do deployment. Para executar também o ensaio HTTP no ambiente de teste, configure `RUN_AUTOSCALING_TEST=true` no pipeline da `main`. O runner precisa de Python 3, acesso ao cluster e permissão para Jobs/ConfigMaps no namespace. Esse ensaio gera carga real; use uma janela reservada pelo grupo. As evidências ficam nos artifacts de `verify:autoscaling`.

Os planos binários contêm dados sensíveis: os artifacts de `terraform:plan` têm download restrito a Maintainers. O deployment usa o plano aprovado, mas as imagens existentes ainda usam tags `latest`; para reprodutibilidade completa de produção, o grupo deve promover digests imutáveis.

Para reproduzir em Kubernetes local, consulte [o laboratório Kind](local/README.md). A validação local não substitui a confirmação de um pipeline verde e do deployment no MicroK8s do grupo.

O [ensaio de 09/12/2026](docs/atividade2-resultados.md) comprovou 1 → 3 → 1 réplicas em API e frontend, com 189.585 requisições e zero falhas HTTP. Os dados resumidos estão versionados junto ao relatório.
