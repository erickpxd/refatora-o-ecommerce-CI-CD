# Observabilidade do Qatu no MicroK8s

A Atividade 1 integra a loja, a API principal e a API de mensagens. O nome dos repositórios é histórico.

| Repositório | Serviço no MicroK8s | Implementação |
| --- | --- | --- |
| `backend` | `frontend` | Next.js e rota dinâmica do catálogo |
| `frontend` | `api` | NestJS e Prisma |
| `nginx` | `messages` | NestJS, Prisma e autenticação JWT |
| `infrastructure` | `proxy` e stack de observabilidade | Nginx, Kubernetes e Terraform |

## Design

- **Métricas.** Prometheus coleta requisições por classe HTTP, duração e descarte de telemetria em cada Pod. O cAdvisor mede CPU e memória. O kube-state-metrics informa a disponibilidade de réplicas, a fase dos Pods e a condição dos nós.
- **Logs.** Os serviços escrevem eventos HTTP em JSON com método, grupo de rota, status, duração, nível, `trace_id` e `span_id`. O Collector recebe os mesmos eventos via OTLP/HTTP e os encaminha ao Loki. Os eventos omitem query strings, conteúdo de mensagens, corpos HTTP e cabeçalhos de autenticação.
- **Rastreios.** No fluxo do catálogo, a cadeia é navegador → Nginx → Next.js → API NestJS. O Node preenche o contexto W3C `traceparent` na chamada interna. O Tempo recebe os spans do servidor Next.js, da chamada HTTP e do servidor da API. Mensagens registra suas próprias solicitações, já que o catálogo não precisa chamar esse serviço.
- **Visualização e alertas.** O Grafana recebe data sources, dashboard e ligação de logs a traces por provisionamento. O Prometheus avalia as regras e o Alertmanager entrega e-mails. O Mailpit armazena as mensagens do laboratório; o grupo pode configurar um servidor SMTP para entrega externa.

O módulo `infrastructure/observability` define o namespace, os workloads, serviços, PVCs, ConfigMaps, Secrets e RBAC. A integração de aplicação em `infrastructure/terraform` monta o instrumentador somente quando `telemetry.enabled` está ativo. O arquivo montado opera junto ao Node com OTLP/JSON, W3C Trace Context e formato de métricas Prometheus. Hashes nas anotações dos Deployments disparam nova revisão quando a configuração muda.

Prometheus, Loki e Tempo adotam retenção de três dias, adequada ao exercício. O Loki faz compactação e retenção no armazenamento local. A retenção configurada por tempo não equivale a quota de disco no `microk8s-hostpath`. A stack tem uma réplica por componente e compartilha o nó com a aplicação. Uma falha total do nó pode interromper também o envio de alertas. A bancada amostra todos os rastreios HTTP e limita a fila na aplicação. Em carga maior, observe `qatu_telemetry_dropped_total`, capacidade de disco e estratégia de amostragem. A métrica de latência é média, então picos entre poucos usuários podem ficar ocultos; percentis exigiriam histogramas ou cálculo sobre traces.

## Preparação da VM

A infraestrutura registra o runner `microk8s` na VM `barbudosserver`. Se o grupo tiver acesso a esse ambiente, use uma instância autorizada para o ensaio, com estado e namespace reservados. Para um laboratório pessoal, crie **Qatu-Observabilidade** no VirtualBox com a ISO Ubuntu Server 26.04 LTS, 4 vCPUs, 8 GB de RAM e disco dinâmico de 50 GB. A VM `Ubuntu-RAID5` tem discos e snapshots do exercício de RAID.

Na VM, confirme o MicroK8s e o espaço em disco. Se for uma VM nova, instale MicroK8s e Docker, conforme o método usado pelo grupo. Instale também o [Terraform CLI oficial](https://developer.hashicorp.com/terraform/install) 1.6 ou posterior e tenha `curl` e `python3` disponíveis.

```bash
sudo snap install microk8s --classic  # somente em uma VM sem MicroK8s
sudo usermod -aG microk8s "$USER"      # reconecte a sessão após adicionar o grupo
microk8s status --wait-ready
microk8s enable dns hostpath-storage
microk8s kubectl get nodes
microk8s kubectl get storageclass
df -h
```

O acesso às interfaces pode usar port-forward dentro da VM e túneis SSH no computador. Em rede NAT, configure um encaminhamento somente de host `127.0.0.1:2222` para a porta 22 da VM, caso a VM não tenha endereço diretamente acessível. Confirme que o OpenSSH Server está ativo na VM.

## Deploy com Terraform

Faça checkout dos cinco repositórios na mesma pasta. Use os commits listados no fim da página. Os merge requests permitem acompanhar a publicação dos repositórios no GitLab.

A sequência abaixo usa uma VM de laboratório com a aplicação criada em `qatu`. No servidor compartilhado, combine com o grupo o namespace, a porta NodePort e um `secret_suffix` separado para o estado da aplicação, ou utilize o estado da própria instância já destinada à demonstração. Confira o plano antes de aplicar.

### Imagens da aplicação

Em um nó de demonstração com Docker, construa e importe as três imagens a partir da pasta que contém os repositórios. Se usar o GitLab Container Registry, use tags que contenham os commits instrumentados e mantenha a autenticação do Registry no Secret existente.

```bash
docker build -t qatu-web:observabilidade ./backend
docker build -t qatu-api:observabilidade ./frontend
docker build -t qatu-mensagens:observabilidade ./nginx
docker save qatu-web:observabilidade qatu-api:observabilidade qatu-mensagens:observabilidade | microk8s images import
cd infrastructure
```

### Stack e aplicação

```bash
umask 077
mkdir -p "$HOME/.kube"
microk8s config > "$HOME/.kube/config-qatu"
export KUBECONFIG="$HOME/.kube/config-qatu"
export TF_VAR_kubeconfig_path="$KUBECONFIG"

read -rsp 'Senha do Grafana (mínimo 12 caracteres): ' TF_VAR_grafana_password
printf '\n'
export TF_VAR_grafana_password

terraform -chdir=observability init
terraform -chdir=observability validate
terraform -chdir=observability plan -out=tfplan
terraform -chdir=observability apply tfplan

terraform -chdir=observability output -json application_telemetry |
  python3 -c 'import json,sys; print(json.dumps({"telemetry": json.load(sys.stdin)}, indent=2))' \
  > terraform/telemetry.auto.tfvars.json

cat > terraform/lab.auto.tfvars.json <<'JSON'
{
  "image_pull_policy": "IfNotPresent",
  "images": {
    "frontend": "qatu-web:observabilidade",
    "api": "qatu-api:observabilidade",
    "messages": "qatu-mensagens:observabilidade",
    "postgres": "postgres:15-alpine",
    "proxy": "nginx:alpine"
  }
}
JSON

terraform -chdir=terraform init -reconfigure -backend-config="config_path=$KUBECONFIG"
terraform -chdir=terraform validate
terraform -chdir=terraform plan -out=tfplan
terraform -chdir=terraform apply tfplan

microk8s kubectl -n qatu get pods,deployments
microk8s kubectl -n qatu-observability get pods,deployments,pvc
```

Defina `TF_VAR_jwt_secret`, `TF_VAR_api_postgres_password` e `TF_VAR_messages_postgres_password` antes de criar uma instância em rede compartilhada. O estado local da observabilidade contém os Secrets provisionados. Guarde-o junto às configurações do laboratório em diretório com acesso restrito. A senha do Grafana inicializa uma nova base de dados; para rotacioná-la depois da primeira instalação, use o fluxo de administração do Grafana.

As saídas `service_urls`, `grafana_dashboard` e `alert_notification` mostram os endereços e portas. Se alterar `app_namespace`, aplique o mesmo namespace na aplicação. Se mudar o prefixo HTTP do catálogo, configure `routes.api` e passe o prefixo sem a barra final em `docker build --build-arg NEXT_PUBLIC_API_URL=...`.

## Tráfego, logs e rastreios

Abra um terminal separado para cada port-forward, ou rode os comandos em segundo plano em uma sessão que permaneça aberta.

```bash
microk8s kubectl -n qatu-observability port-forward svc/grafana 3000:3000
microk8s kubectl -n qatu-observability port-forward svc/prometheus 9090:9090
microk8s kubectl -n qatu-observability port-forward svc/loki 3100:3100
microk8s kubectl -n qatu-observability port-forward svc/tempo 3200:3200
microk8s kubectl -n qatu-observability port-forward svc/mailpit 8025:8025
```

Se o navegador estiver no computador, encaminhe as portas da VM por SSH. Substitua `usuario` por sua conta na VM e ajuste endereço e porta conforme a rede.

```bash
ssh -N -p 2222 -L 3000:127.0.0.1:3000 -L 8025:127.0.0.1:8025 -L 30080:127.0.0.1:30080 usuario@127.0.0.1
```

Execute `./observability/scripts/smoke.sh` a partir de `infrastructure`, na VM. O script chama a página inicial, a rota normal do catálogo e uma rota autenticada de mensagens sem credencial. Ele verifica no Prometheus os três alvos de aplicação, cAdvisor e estado do cluster. Depois confirma no Tempo e Loki que o catálogo produziu um trace e dois logs com o mesmo ID. O 401/403 em Mensagens é esperado no teste e deve aparecer na série de 4xx.

1. Em `http://localhost:3000/d/qatu-overview`, entre com usuário `admin` e a senha informada na instalação. Selecione os últimos 15 minutos e use a loja em `http://localhost:30080` enquanto coleta pelo menos dois minutos de amostras.
2. No Grafana Explore, selecione **Loki** e execute `{service_name=~"qatu-(frontend|api)"} |= "TRACE_ID"` com o ID retornado pelo script. Expanda as duas linhas e use **Abrir rastreio**.
3. Em **Tempo**, confirme a relação entre o span de entrada do Next.js, a chamada à API e o span do NestJS. Compare os status e durações do mesmo ID. Em caso de `No data`, verifique `/targets` no Prometheus e os logs dos Deployments `collector`, `loki` e `tempo`. Se cAdvisor estiver DOWN, examine acesso ao kubelet, autorização `nodes/metrics` e o certificado do nó.

## Alertas e notificações

| Alerta | Condição | Janela |
| --- | --- | --- |
| `QatuHttpErrors` | Pelo menos 5 respostas 5xx e mais de 5% de erros por serviço | Janela de 5 min, sustentada por 1 min |
| `QatuCpuHigh` | Uso por container acima de 80% do limite de CPU | Média de 5 min, sustentada por 5 min |
| `QatuMemoryHigh` | Working set acima de 80% do limite de memória | 5 min |
| `QatuServiceUnavailable` | Réplicas disponíveis abaixo do total desejado | 2 min |
| `QatuMetricsMissing` | Deployment ativo sem um endpoint de métricas saudável | 2 min |
| `QatuNodeNotReady` | Nó fora de Ready | 2 min |
| `QatuClusterMetricsUnavailable` | Falha de coleta do kube-state-metrics ou cAdvisor | 2 min |

O Alertmanager agrupa por alerta e identidade do recurso e espera 15 segundos antes da primeira notificação. Os e-mails de resolução são enviados pelo mesmo receiver. Para demonstrar uma falha real de coleta de forma reversível, use uma instância isolada de laboratório. O exemplo muda apenas a porta do exportador de Mensagens, mantendo a API de mensagens na porta de serviço.

```bash
microk8s kubectl -n qatu set env deployment/messages QATU_METRICS_PORT=9465
microk8s kubectl -n qatu rollout status deployment/messages
# Após cerca de 3 minutos, confirme QatuMetricsMissing em :9090/alerts.
# Abra a mensagem em http://localhost:8025 e faça a captura.
microk8s kubectl -n qatu rollout undo deployment/messages
microk8s kubectl -n qatu rollout status deployment/messages
```

Em caso de SMTP externo, configure `email.smarthost`, remetente, destinatário e usuário de acordo com o relay e passe a senha por `TF_VAR_smtp_password`. Use STARTTLS e um endereço destinatário aprovado pelo grupo. A configuração de exemplo está em `observability/observability.tfvars.example`.

## Resultado do ensaio

Em 3 de dezembro de 2026, o laboratório usou a VM `qatu-observabilidade` com Kubernetes v1.35.6, Terraform 1.9.8 e provider Kubernetes 2.38.0. O volume raiz foi ampliado de 24 GiB para 36 GiB com os extents livres do disco virtual. O Terraform criou 35 recursos de observabilidade e 18 recursos da aplicação. Os cinco volumes da stack vincularam à classe `microk8s-hostpath`.

- O Prometheus coletou Next.js, API e Mensagens, além do cAdvisor e do kube-state-metrics. O `promtool` verificou a configuração e as sete regras.
- O catálogo respondeu HTTP 200. O Loki retornou dois eventos com o ID `5305c98c9a6524500f59a9954d225777`. O Tempo mostrou três spans encadeados, incluindo a chamada de saída do Next.js e o span de entrada da API.
- O teste mudou temporariamente a porta de métricas de Mensagens. O Prometheus marcou `QatuMetricsMissing` como *Firing*, e o Alertmanager entregou a notificação ao Mailpit.
- O plano de desativação listou somente os 35 recursos da stack. A aplicação e a stack ficaram no cluster para demonstração.

## Evidências para o PDF

| Captura | Deve mostrar |
| --- | --- |
| **01 — Dashboard HTTP** | Intervalo de tempo, loja/API/mensagens, tráfego, 4xx/5xx, latência e quantidade de alvos |
| **02 — Recursos do cluster** | Réplicas desejadas/disponíveis, CPU, memória e nós Ready |
| **03 — Logs** | Loki Explore com as duas linhas do catálogo, status e o mesmo `trace_id` |
| **04 — Rastreio distribuído** | Tempo com Next.js e API, indicando o mesmo ID da captura anterior |
| **05 — Alerta e e-mail** | Regra em Firing e notificação recebida no Mailpit ou no relay do grupo |
| **06 — Commits** | Nome dos repositórios e hash, com `git show --stat --oneline 1f81ad4` em infraestrutura |

Use carregamento real da loja ou o script. Preserve a hora da captura e o nome do ambiente. Remova da tela valores de secrets, kubeconfigs e credenciais do Registry. A saída de `git show --stat` mostra a presença dos arquivos de IaC. As capturas do Grafana e do Mailpit documentam o comportamento durante o ensaio.

## Desativação

No Terraform da aplicação, remova `terraform/telemetry.auto.tfvars.json` ou sobrescreva `telemetry.enabled = false`. Revise e aplique o plano antes de remover a stack. O plano de destruição de observabilidade inclui seus PVCs. Exporte as evidências e os dados necessários antes de aplicar a destruição.

```bash
terraform -chdir=terraform plan
terraform -chdir=terraform apply
terraform -chdir=observability plan -destroy -out=tfplan
terraform -chdir=observability apply tfplan
```

## Commits da atividade

| Repositório | Commit | Mudança |
| --- | --- | --- |
| `backend` | `99df638` | Encadeia o catálogo entre Next.js e API e ativa o preload do frontend |
| `frontend` | `e8bb345` | Carrega a instrumentação no processo principal da API |
| `nginx` | `81d4a0d` | Carrega a instrumentação no serviço de mensagens |
| `infrastructure` | `1f81ad4` | Provisiona a stack, o dashboard, as regras e a integração dos workloads |
| `infrastructure` | `0090e55` | Aplica a formatação do Terraform e fixa o provider verificado no laboratório |

## Publicação no GitLab

| Repositório | Merge request | Situação em 3 de dezembro de 2026 |
| --- | --- | --- |
| `backend` | [!2](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/backend/-/merge_requests/2) | Integrado à `main` em `acc10ae` |
| `frontend` | [!2](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/frontend/-/merge_requests/2) | Integrado à `main` em `3bd1359` |
| `nginx` | [!2](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/nginx/-/merge_requests/2) | Integrado à `main` em `186d136` |
| `infrastructure` | [!4](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/infrastructure/-/merge_requests/4) | Publicado na branch `feature/observabilidade-microk8s` com merge automático habilitado |

As validações de infraestrutura passaram no GitLab. O [job `terraform:plan`](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/infrastructure/-/jobs/18629725276) aguarda um runner apto com a tag `microk8s`. O ensaio da atividade foi executado separadamente na VM de laboratório e está registrado nesta página.

## Referências técnicas

- [Kubernetes — observabilidade e endpoints do kubelet](https://kubernetes.io/docs/concepts/cluster-administration/observability/)
- [OpenTelemetry — protocolo OTLP](https://opentelemetry.io/docs/specs/otlp/)
- [Grafana Loki — ingestão OTLP](https://grafana.com/docs/loki/latest/send-data/otel/)
- [Grafana — correlação Tempo e Loki](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/configure-trace-to-logs/)
- [Prometheus — configuração do Alertmanager](https://prometheus.io/docs/alerting/latest/configuration/)
