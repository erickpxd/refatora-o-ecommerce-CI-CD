# Preparação do ambiente

[Voltar ao início](/home)

## Pré-requisitos

- Git;
- Docker com o plugin Compose;
- Node.js 20 e npm para execução sem containers;
- portas locais 80, 3000, 3001, 3002, 5432 e 5433 disponíveis, ou valores
  alternativos no arquivo de ambiente.

## Clonar os quatro repositórios

```bash
mkdir quarteto-barbudo
cd quarteto-barbudo

git clone git@gitlab.com:jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/frontend.git qatu-api
git clone git@gitlab.com:jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/backend.git qatu-app
git clone git@gitlab.com:jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/infrastructure.git qatu-infra
git clone git@gitlab.com:jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/nginx.git qatu-mensagens
```

## Subir a solução completa

```bash
cd qatu-infra
cp env/dev.env.example env/dev.env
docker compose --env-file env/dev.env -f docker-compose.dev.yml up -d --build
```

O startup aplica as migrations dos dois bancos automaticamente.

## Endereços locais

| Recurso | URL |
| --- | --- |
| Aplicação pelo proxy | `http://localhost` |
| API pelo proxy | `http://localhost/api` |
| Mensagens pelo proxy | `http://localhost/api/messages` |
| API direta | `http://localhost:3000` |
| Swagger da API | `http://localhost:3000/api/docs` |
| Mensagens direta | `http://localhost:3002` |
| Swagger de mensagens | `http://localhost:3002/docs` |

## Conferir os containers

```bash
docker compose --env-file env/dev.env -f docker-compose.dev.yml ps
docker compose --env-file env/dev.env -f docker-compose.dev.yml logs -f
```

## Parar sem apagar dados

```bash
docker compose --env-file env/dev.env -f docker-compose.dev.yml down
```

Não use `down --volumes` quando precisar preservar os bancos locais.

## Executar verificações isoladas

API principal:

```bash
cd qatu-api
cp .env.example .env
npm ci
npx prisma generate
npm test
npm run build
```

Aplicação web:

```bash
cd qatu-app
cp .env.example .env.local
npm ci
npm test
npm run build
```

Mensagens:

```bash
cd qatu-mensagens
cp .env.example .env
npm ci
npx prisma generate
npm test
npm run build
```

Para falhas comuns, consulte [Infraestrutura local](/components/infrastructure).
