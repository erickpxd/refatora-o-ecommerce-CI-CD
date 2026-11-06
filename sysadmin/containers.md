# Containers e Container Registry

[Administração de sistemas](/sysadmin) · [Início](/home)

Esta página registra como as imagens do Qatu são construídas, executadas e
publicadas no GitLab Container Registry. Ela faz parte da etapa de
[Administração de Sistemas](/sysadmin).

## Imagens

| Imagem | Repositório de origem | Dockerfile | Porta |
| --- | --- | --- | ---: |
| `qatu-api:1.0` | `frontend` (Qatu API) | multi-stage `node:20-alpine`, usuário `nestjs` | 3000 |
| `qatu-app:1.0` | `backend` (Qatu App) | multi-stage `node:20-alpine`, saída standalone do Next.js, usuário `nextjs` | 3001 |

Os paths dos repositórios continuam trocados; consulte
[Repositórios](/architecture/repositories). O serviço de mensagens ainda não foi
publicado no registry.

## Build

Com os repositórios clonados conforme [Preparação do ambiente](/getting-started):

```bash
docker build -t qatu-api:1.0 qatu-api
docker build -t qatu-app:1.0 qatu-app
docker images | grep qatu
```

## Execução imperativa com `docker run`

Cada recurso é criado por um comando explícito. Os nomes e a rede abaixo são os
usados pelo grupo; senhas e segredo são valores de desenvolvimento.

```bash
docker network create qatu-net

docker run -d --name qatu-db --network qatu-net \
  -e POSTGRES_DB=qatu -e POSTGRES_USER=qatu -e POSTGRES_PASSWORD=<senha> \
  -v qatu-pgdata:/var/lib/postgresql/data \
  postgres:15-alpine

docker run -d --name qatu-be --network qatu-net -p 3000:3000 \
  -e DATABASE_URL=postgresql://qatu:<senha>@qatu-db:5432/qatu \
  -e JWT_SECRET=<segredo> \
  qatu-api:1.0

docker run -d --name qatu-fe --network qatu-net -p 3001:3001 \
  qatu-app:1.0
```

Verificação:

```bash
docker ps
docker logs qatu-be
curl -s http://localhost:3000/products/all
```

Limpeza:

```bash
docker rm -f qatu-fe qatu-be qatu-db
docker network rm qatu-net
```

## Execução declarativa com Docker Compose

O mesmo ambiente, com mensagens e Nginx, é descrito em
`qatu-infra/docker-compose.dev.yml`:

```bash
cd qatu-infra
docker compose --env-file env/dev.env -f docker-compose.dev.yml config --quiet
docker compose --env-file env/dev.env -f docker-compose.dev.yml up -d --build --wait
```

Detalhes de serviços, portas e diagnóstico ficam em
[Infraestrutura local](/components/infrastructure).

| Aspecto | `docker run` | Docker Compose |
| --- | --- | --- |
| Definição | Comandos digitados em sequência | Arquivo YAML versionado |
| Rede e volumes | Criados manualmente | Criados pelo Compose |
| Ordem de inicialização | Responsabilidade de quem executa | `depends_on` com healthchecks |
| Reprodutibilidade | Depende do histórico de comandos | Mesmo resultado a cada `up` |

## Publicação no GitLab Container Registry

Cada projeto do grupo possui seu próprio registry. O path da imagem precisa
estar em letras minúsculas.

```bash
docker login registry.gitlab.com

REGISTRY=registry.gitlab.com/jala-university1/cohort-3/pt.cssa-366.ga.t2.26.m3/sa/quarteto-barbudo

docker tag qatu-api:1.0 $REGISTRY/frontend/qatu-api:1.0
docker tag qatu-app:1.0 $REGISTRY/backend/qatu-app:1.0

docker push $REGISTRY/frontend/qatu-api:1.0
docker push $REGISTRY/backend/qatu-app:1.0
```

Use um personal access token com escopos `read_registry` e `write_registry`
como senha. Não registre o token em arquivos versionados.

As imagens publicadas podem ser conferidas em **Deploy → Container Registry**
nos projetos `frontend` e `backend`.

### Usar uma imagem publicada

```bash
docker pull $REGISTRY/frontend/qatu-api:1.0
```

## Próximos passos

- publicar a imagem do serviço de mensagens;
- automatizar build e push na pipeline com `CI_REGISTRY` e `CI_JOB_TOKEN`;
- definir convenção de tags (versão semântica e SHA do commit).
