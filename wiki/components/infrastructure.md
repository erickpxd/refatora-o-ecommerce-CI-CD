# Infraestrutura local

[Componentes](/components) · [Início](/home)

O repositório Qatu Infra contém somente a execução local. Não existem servidor,
deploy, rollback ou Ansible. As imagens da API e do App foram publicadas
manualmente no Container Registry; consulte
[Containers e Container Registry](/sysadmin/containers).

## Serviços do Compose

| Serviço | Porta padrão | Persistência |
| --- | ---: | --- |
| `api-db` | 5432 | volume `api-pgdata` |
| `api` | 3000 | banco `api-db` |
| `messages-db` | 5433 | volume `messages-pgdata` |
| `messages` | 3002 | banco `messages-db` |
| `frontend` | 3001 | sem persistência local |
| `proxy` | 80 | configuração Nginx montada |

## Roteamento do Nginx

| Caminho público | Destino interno |
| --- | --- |
| `/` | `frontend:3001` |
| `/api/messages` e `/api/messages/*` | `messages:3002/messages*` |
| `/api/*` | `api:3000/*` |

O cabeçalho `Authorization` é encaminhado aos dois serviços protegidos.

## Arquivo de ambiente

Crie `env/dev.env` a partir de `env/dev.env.example`. O arquivo real é
ignorado pelo Git.

É possível alterar portas por meio de:

- `API_PORT` e `API_DB_PORT`;
- `APP_PORT`;
- `MESSAGES_PORT` e `MESSAGES_DB_PORT`;
- `PROXY_PORT`.

## Comandos úteis

Subir e aguardar healthchecks:

```bash
docker compose --env-file env/dev.env -f docker-compose.dev.yml up -d --build --wait
```

Consultar estado e logs:

```bash
docker compose --env-file env/dev.env -f docker-compose.dev.yml ps
docker compose --env-file env/dev.env -f docker-compose.dev.yml logs -f api messages proxy
```

Reconstruir um serviço:

```bash
docker compose --env-file env/dev.env -f docker-compose.dev.yml up -d --build api
```

## Diagnóstico

### Porta ocupada

Altere a porta correspondente em `env/dev.env` e execute novamente o Compose.

### Serviço não fica saudável

```bash
docker compose --env-file env/dev.env -f docker-compose.dev.yml logs api
docker compose --env-file env/dev.env -f docker-compose.dev.yml logs messages
```

### Erro de banco

Confirme se o banco está saudável e se as credenciais do serviço correspondem
às credenciais do container PostgreSQL.

### Imagens antigas

```bash
docker compose --env-file env/dev.env -f docker-compose.dev.yml build --no-cache
```

Não remova volumes para solucionar problemas sem antes avaliar a perda dos
dados locais.
