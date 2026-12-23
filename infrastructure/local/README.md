# Ensaio local da Atividade 2

Pré-requisitos: Docker em execução, Kind 0.33.0, kubectl compatível, Terraform >=1.7 e Python 3.
O cluster é um ambiente local de laboratório; não representa alta disponibilidade nem um serviço gerenciado em nuvem.

Na pasta que contém os clones `backend`, `frontend`, `nginx` e `infrastructure`:

```powershell
kind create cluster --name qatu-atividade2 --config infrastructure/local/kind.yaml --kubeconfig tools/kubeconfig --wait 180s
kubectl --kubeconfig tools/kubeconfig apply -f infrastructure/local/metrics-server.yaml
docker build -t qatu-api:atividade2 ./frontend
docker build -t qatu-frontend:atividade2 ./backend
docker build -t qatu-messages:atividade2 ./nginx
kind load docker-image --name qatu-atividade2 qatu-api:atividade2 qatu-frontend:atividade2 qatu-messages:atividade2
Copy-Item infrastructure/local/kind.tfvars.example infrastructure/terraform/local.tfvars
$env:TF_VAR_kubeconfig_path = (Resolve-Path tools/kubeconfig).Path
terraform -chdir=infrastructure/terraform init -reconfigure "-backend-config=config_path=$env:TF_VAR_kubeconfig_path"
terraform -chdir=infrastructure/terraform plan "-var-file=local.tfvars" -out=tfplan
terraform -chdir=infrastructure/terraform apply tfplan
kubectl --kubeconfig tools/kubeconfig get nodes
kubectl --kubeconfig tools/kubeconfig -n qatu get deployments,pods,services,hpa
python infrastructure/scripts/test-autoscaling.py --kubeconfig tools/kubeconfig --output infrastructure/evidence
```

A aplicação fica em http://localhost:30080 e a API em http://localhost:30080/api/products/all.
O estado do Terraform fica em um Secret no `kube-system` deste cluster. Não remova o cluster antes de guardar as evidências.
O kubeconfig, planos e arquivos de variáveis privados não devem ser versionados.

O manifesto do Metrics Server é baseado no release oficial v0.9.1. A opção `--kubelet-insecure-tls` é exclusiva deste laboratório Kind, por causa do certificado local do kubelet. No MicroK8s use seu addon de métricas configurado pelo administrador.

O teste cria um Job k6 com 40 usuários virtuais por serviço durante quatro minutos, coleta os HPAs e Deployments a cada 15 segundos e observa seis minutos de recuperação. Ele remove somente o próprio Job/ConfigMap ao encerrar a carga. Retorna código 1 se houver >=1% de falhas HTTP em qualquer serviço, se algum serviço não aumentar réplicas ou se não voltar de 1 para mais réplicas e depois a 1.
Os dados completos ficam em `samples.jsonl`, `load.log` e `summary.json` no diretório de evidências. Execute em um ambiente sem tráfego concorrente para a comparação 1 → pico → 1.

Referências: [Kind](https://kind.sigs.k8s.io/docs/user/quick-start/) e [Metrics Server v0.9.1](https://github.com/kubernetes-sigs/metrics-server/releases/tag/v0.9.1).

## Ambiente usado nesta máquina

O Docker Desktop armazena seus dados no disco H:, onde a espera por I/O impediu o bootstrap. Foi criado um WSL 2 separado chamado `QatuAtividade2`, com disco em `C:\Users\nicho\atividade2-k8s\tools\wsl`. Ele usa Alpine 3.25 e seu próprio Docker, acessível somente pelo socket Unix dentro da distribuição. O Docker Desktop e seus outros projetos permanecem separados.

Neste ambiente, prefixe os comandos Docker e Kind com `wsl -d QatuAtividade2 -u root --`. Caminhos passados a esses comandos usam `/mnt/c/Users/nicho/atividade2-k8s/...`. Terraform, kubectl e Python continuam no Windows com `tools/kubeconfig`.

Para iniciar o daemon após reiniciar o computador, execute em um terminal separado:

```powershell
wsl -d QatuAtividade2 -u root -- dockerd --host=unix:///var/run/docker.sock
```

Para conferir o cluster sem alterá-lo:

```powershell
wsl -d QatuAtividade2 -u root -- docker ps
kubectl --kubeconfig tools/kubeconfig get nodes
```

Durante a preparação, o DNS automático do WSL retornou apenas IPv6 para o registry de Kubernetes, sem rota IPv6 disponível. Somente esta distribuição foi configurada para usar o resolver `1.1.1.1`, com `generateResolvConf=false` em `/etc/wsl.conf`. A resolução DNS do Windows e do Docker Desktop não foi alterada.

As capturas textuais podem ser coletadas com `scripts/capture-evidence.ps1 -Kubeconfig <arquivo> -OutputDirectory evidence -Phase <fase>`. O arquivo inclui horário, comandos e saídas reais de nós, Deployments, Services, HPA e métricas. Não contém o conteúdo de Secrets.
