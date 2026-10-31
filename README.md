# Qatu Infra

Infraestrutura local e de produção dos quatro repositórios Qatu.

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

## Produção

O deploy usa Docker Compose, Nginx e Ansible com troca blue-green. As imagens
são produzidas nos pipelines dos três repositórios de aplicação e consumidas
por tags imutáveis neste repositório.

Configure como variáveis protegidas do GitLab:

- `API_IMAGE`, `API_TAG`;
- `APP_IMAGE`, `APP_TAG`;
- `MESSAGES_IMAGE`, `MESSAGES_TAG`;
- `JWT_SECRET`, `CORS_ORIGINS`;
- `API_DATABASE_URL`, `API_POSTGRES_PASSWORD`;
- `MESSAGES_DATABASE_URL`, `MESSAGES_POSTGRES_PASSWORD`;
- `SSH_PRIVATE_KEY`, `PROD_HOST`, `PROD_USER`;
- opcionalmente `BASTION_HOST` e `BASTION_USER`;
- `REGISTRY_USER` e `REGISTRY_PASSWORD` com leitura dos três registries.

As demais variáveis e seus valores de exemplo estão em
`env/prod.env.example`. Nunca versione arquivos `env/*.env` reais.

## Deploy manual

```bash
ansible-playbook -i ansible/hosts.ini ansible/deploy.yml
```

Rollback:

```bash
ansible-playbook -i ansible/hosts.ini ansible/rollback.yml
```
