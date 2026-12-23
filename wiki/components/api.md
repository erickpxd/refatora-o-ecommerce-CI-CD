# API principal

[Componentes](/components) · [Início](/home)

Serviço NestJS responsável pelo domínio principal. A porta padrão é `3000` e a
documentação Swagger fica em `/api/docs`.

## Autenticação

| Método | Rota | Acesso | Finalidade |
| --- | --- | --- | --- |
| POST | `/auth/signup` | Público | Criar usuário e emitir JWT |
| POST | `/auth/signin` | Público | Autenticar e emitir JWT |
| GET | `/users/me` | Autenticado | Consultar usuário atual |

Envie o token nas rotas protegidas:

```http
Authorization: Bearer <token>
```

## Produtos

| Método | Rota | Acesso |
| --- | --- | --- |
| GET | `/products/all` | Público |
| GET | `/products/:id` | Público |
| GET | `/products/my` | Vendedor ou administrador |
| POST | `/products/create` | Vendedor ou administrador |
| PUT | `/products/:id` | Proprietário ou administrador |
| DELETE | `/products/:id` | Proprietário ou administrador |
| POST | `/products/:id/comments` | Autenticado |
| POST | `/products/:id/ratings` | Autenticado |
| GET | `/products/:id/ratings/average` | Público |

`GET /products/all` aceita filtros de categoria, texto, preço, ordenação e
paginação. Produtos removidos por soft delete não aparecem no catálogo.

## Vendas

| Método | Rota | Finalidade |
| --- | --- | --- |
| POST | `/sales/purchase` | Concluir compra e debitar estoque |
| GET | `/sales/my-purchases` | Listar compras do usuário |
| GET | `/sales/my-sales` | Listar vendas do vendedor |
| GET | `/sales/:id` | Consultar venda da qual o usuário participa |
| PUT | `/sales/:id/approve` | Aprovar venda |
| PUT | `/sales/:id/reject` | Rejeitar venda |

Exemplo de checkout:

```json
{
  "products": [
    { "productId": "1", "quantity": 2 }
  ]
}
```

## Solicitações de vendedor

| Método | Rota | Acesso |
| --- | --- | --- |
| POST | `/seller-requests` | Usuário autenticado |
| GET | `/seller-requests/my-request` | Solicitante |
| DELETE | `/seller-requests/my-request` | Solicitante |
| GET | `/seller-requests` | Administrador |
| GET | `/seller-requests/:id` | Administrador |
| PUT | `/seller-requests/:id/review` | Administrador |

## Variáveis de ambiente

| Variável | Finalidade |
| --- | --- |
| `DATABASE_URL` | Conexão PostgreSQL |
| `JWT_SECRET` | Assinatura e validação dos tokens |
| `PORT` | Porta HTTP, padrão `3000` |
| `CORS_ORIGINS` | Origens permitidas separadas por vírgula |
| `FEATURE_NEW_CHECKOUT` | Feature flag do checkout |

## Módulos sem funcionalidade completa

Os módulos `orders` e `payments` existem como estrutura, mas ainda não possuem
implementação de negócio completa. Pagamentos reais permanecem fora do escopo.

Consulte [Modelo de dados](/architecture/data-model) e [Segurança](/architecture/security).
