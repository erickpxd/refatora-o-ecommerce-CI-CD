# Modelo de dados

[Arquitetura](/architecture) · [Início](/home)

O Qatu utiliza dois bancos PostgreSQL independentes. Cada serviço é o único
responsável por seu schema e suas migrations.

## Banco da API principal

```mermaid
erDiagram
    User ||--o{ Product : publica
    User ||--o{ Comment : escreve
    User ||--o{ Rating : atribui
    User ||--o| SellerRequest : solicita
    User ||--o{ Sale : compra
    User ||--o{ Sale : vende
    Product ||--o{ Comment : recebe
    Product ||--o{ Rating : recebe
    Product ||--o{ SalesProducts : compoe
    Sale ||--o{ SalesProducts : contem
```

### Entidades

| Entidade | Finalidade |
| --- | --- |
| `User` | Conta, credencial e papel |
| `SellerRequest` | Solicitação e revisão do perfil de vendedor |
| `Product` | Catálogo, preço, categoria, estoque e soft delete |
| `Comment` | Comentário de usuário em produto |
| `Rating` | Nota única de um usuário para um produto |
| `Sale` | Compra, comprador, vendedor e estado |
| `SalesProducts` | Relação entre venda, produto e quantidade |

IDs são `BigInt`. Ao sair da API, devem ser serializados como string para
evitar incompatibilidade com JSON.

## Banco de mensagens

```mermaid
erDiagram
    Message {
        bigint id PK
        string content
        bigint senderId
        bigint receiverId
        datetime createdAt
        datetime updatedAt
        datetime deletedAt
    }
```

`senderId` e `receiverId` representam usuários da API principal, mas não são
chaves estrangeiras. A consistência entre serviços deve ser tratada por
contrato ou eventos, não por acesso cruzado aos bancos.

## Migrations

- migrations do domínio principal ficam no Qatu API;
- migrations de conversas ficam no Qatu Mensagens;
- containers aplicam `prisma migrate deploy` ao iniciar;
- alterações de schema devem ser compatíveis com a versão anterior durante a
  transição;
- nunca edite uma migration já aplicada: crie uma nova migration.

## Dados legados

A migration inicial da API antiga criou uma tabela `Message`. O código atual da
API não a utiliza e não a remove automaticamente para evitar perda de dados. Se
existirem mensagens legadas, elas devem ser migradas explicitamente antes da
remoção da tabela.
