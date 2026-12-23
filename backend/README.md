# Qatu API

API principal do marketplace Qatu, construída com NestJS, Prisma e PostgreSQL.

## Responsabilidades

- autenticação e usuários;
- catálogo, avaliações e comentários;
- solicitações de vendedor;
- vendas, pedidos e pagamentos.

Conversas não pertencem a este serviço. Elas são atendidas pelo [serviço de mensagens](../messages/README.md).

## Desenvolvimento

```bash
cp .env.example .env
npm ci
npx prisma migrate dev
QATU_DEMO_SEED=true npm run seed:dev
npm run dev
```

O seed opcional adiciona 36 anúncios de demonstração e preserva os registros existentes. As imagens ficam em `public/market/` no Qatu App.

A API usa a porta `3000` e publica Swagger em `/api/docs`.

## Verificação

```bash
npm test
npm run build
```

Para executar a solução completa, use o [Docker Compose da infraestrutura](../infrastructure/README.md).
