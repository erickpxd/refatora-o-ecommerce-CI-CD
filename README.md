# Qatu Infra

Infraestrutura local dos quatro repositórios Qatu.

## Repositórios esperados

Mantenha os clones como irmãos para o build local:

```text
quarteto-barbudo/
├── qatu-api/
├── qatu-app/
├── qatu-infra/
└── qatu-mensagens/
```

## Desenvolvimento local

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
O mesmo `JWT_SECRET` é usado apenas para que mensagens valide os tokens emitidos
pela API.

## Pipeline

A pipeline apenas valida o arquivo Docker Compose. Não há publicação de imagem,
deploy, acesso SSH ou dependência de servidor.

## MicroK8s

O Compose da aplicação usa três repositórios irmãos. Nesta cópia, os diretórios
`frontend`, `backend` e `nginx` correspondem, respectivamente, aos projetos
Qatu API, Qatu App e Qatu Mensagens; os contextos de build já apontam para esses
diretórios. O serviço de proxy é mantido pelo repositório `infrastructure`.

O arquivo `k8s-manifests.yaml` foi gerado a partir do Compose com Kompose e
revisado para o cluster local: nomes de imagens, probes, PVCs, segredo,
roteamento do proxy e exposição por NodePort. `depends_on` do Compose não define
ordem de inicialização no Kubernetes; os pods reiniciam até os bancos estarem
prontos.

### 1. Build das imagens no computador hospedeiro

Execute dentro do diretório `infrastructure`, com os quatro repositórios irmãos
presentes:

```bash
docker compose --env-file env/dev.env.example -f docker-compose.dev.yml build api messages frontend
docker save -o /tmp/qatu-local-images.tar qatu-api:local qatu-mensagens:local qatu-app:local
scp /tmp/qatu-local-images.tar barbudos@192.168.1.104:/tmp/
scp k8s-manifests.yaml barbudos@192.168.1.104:/tmp/
scp env/k8s-secret.env.example barbudos@192.168.1.104:/tmp/k8s-secret.env
```

Se o endereço da VM mudar, substitua `192.168.1.104` pelo IPv4 atual. As
credenciais de `k8s-secret.env.example` são somente para laboratório local; use
valores próprios se o ambiente for compartilhado.

### 2. Importar e implantar na VM

Na sessão SSH da VM:

```bash
sudo microk8s ctr image import /tmp/qatu-local-images.tar
sudo microk8s kubectl create secret generic qatu-secrets --from-env-file=/tmp/k8s-secret.env --dry-run=client -o yaml | sudo microk8s kubectl apply -f -
sudo microk8s kubectl apply -f /tmp/k8s-manifests.yaml
sudo microk8s kubectl get pods,services,pvc
```

O proxy fica acessível na porta `30080` do nó. Para testar a partir do
computador hospedeiro:

```bash
curl -i http://192.168.1.104:30080/
curl -i http://192.168.1.104:30080/api/products/all
```

Se algum pod não ficar `Running` ou `Ready`, consulte os eventos e logs:

```bash
sudo microk8s kubectl describe pods
sudo microk8s kubectl logs deployment/api
sudo microk8s kubectl logs deployment/messages
```
