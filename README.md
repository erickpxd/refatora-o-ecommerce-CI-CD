# Qatu API

API principal do marketplace Qatu, construída com NestJS, Prisma e PostgreSQL.

## Responsabilidades

- autenticação e usuários;
- catálogo, avaliações e comentários;
- solicitações de vendedor;
- vendas, pedidos e pagamentos.

Conversas não pertencem a este serviço. Elas são atendidas pelo repositório
`qatu-mensagens`.

## Desenvolvimento

```bash
cp .env.example .env
npm ci
npx prisma migrate dev
npm run seed:dev
npm run dev
```

A API usa a porta `3000` e publica Swagger em `/api/docs`.

## Verificação

```bash
npm test
npm run build
```

Para executar a solução completa, use o Compose do repositório `qatu-infra`.
