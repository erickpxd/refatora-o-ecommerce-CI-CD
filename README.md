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
