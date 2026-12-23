# Qatu Mensagens

Microserviço responsável pelas conversas entre usuários do marketplace Qatu.

## Fronteira do serviço

- possui banco PostgreSQL e migrations próprios;
- valida os tokens JWT emitidos pelo `qatu-api` usando o mesmo segredo;
- grava somente os identificadores dos participantes, sem acessar o banco da API;
- deriva o remetente do token para impedir falsificação de `senderId`.

## Desenvolvimento

```bash
cp .env.example .env
npm ci
npx prisma migrate dev
npm run dev
```

O serviço usa a porta `3002`, expõe healthcheck em `/health` e Swagger em
`/docs`.

## Endpoints

- `POST /messages`
- `GET /messages/conversation?withUserId=<id>`
- `GET /messages/:id`

Todos os endpoints de mensagens exigem `Authorization: Bearer <token>`.
