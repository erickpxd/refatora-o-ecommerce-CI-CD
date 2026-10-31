# Serviço de mensagens

[Componentes](/components) · [Início](/home)

Microserviço NestJS responsável por armazenar e consultar conversas. Usa a
porta `3002`, possui banco PostgreSQL próprio e expõe Swagger em `/docs`.

## Endpoints

| Método | Rota | Finalidade |
| --- | --- | --- |
| GET | `/health` | Healthcheck público |
| POST | `/messages` | Enviar mensagem |
| GET | `/messages/conversation?withUserId=<id>` | Consultar conversa |
| GET | `/messages/:id` | Consultar uma mensagem |

As rotas de mensagens exigem um JWT válido.

## Enviar mensagem

```http
POST /messages
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "content": "Olá, o produto ainda está disponível?",
  "receiverId": "2"
}
```

O cliente não informa `senderId`. O serviço extrai o remetente do campo `sub`
do JWT, evitando que um usuário envie mensagens em nome de outro.

## Isolamento de dados

O banco de mensagens armazena:

- identificador;
- conteúdo;
- identificador do remetente;
- identificador do destinatário;
- datas de criação, atualização e remoção lógica.

Não existem chaves estrangeiras para o banco da API principal. Essa separação
evita que o microserviço acesse tabelas pertencentes a outro domínio.

## Autorização

- somente remetente ou destinatário pode consultar uma mensagem;
- a busca de conversa sempre inclui o usuário autenticado;
- o serviço valida tokens com o mesmo `JWT_SECRET` da API principal.

## Limitações atuais

- não há interface de chat no Qatu App;
- não há WebSocket ou atualização em tempo real;
- não há confirmação de que `receiverId` existe antes da gravação;
- não há bloqueio, denúncia, anexos ou notificações;
- dados antigos da tabela `Message` da API legada não são migrados
  automaticamente.

Esses itens estão registrados em [Limitações e roadmap](/overview/roadmap).
