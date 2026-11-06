# Aplicação web

[Componentes](/components) · [Início](/home)

Frontend em Next.js 14 com App Router, React 18, TypeScript e Tailwind CSS. A
porta de desenvolvimento é `3001`.

## Rotas

| Rota | Finalidade |
| --- | --- |
| `/` | Catálogo e página inicial |
| `/cart` | Carrinho e checkout |
| `/products/:id` | Detalhes, comentários e avaliações |
| `/products/:id/edit` | Edição de produto |
| `/sell` | Cadastro de produto |
| `/seller/products` | Produtos do vendedor |
| `/seller/request` | Solicitação de perfil de vendedor |
| `/admin/seller-requests` | Revisão administrativa |

## Organização

```text
app/          rotas e layouts
views/        componentes de apresentação
viewModels/   estado e coordenação da interface
models/       tipos e modelos do domínio
services/     clientes HTTP
context/      autenticação compartilhada
constants/    constantes da aplicação
__tests__/    testes Jest e Testing Library
cypress/      testes end-to-end com Cypress
```

A organização segue uma separação inspirada em MVVM: Views renderizam a
interface, ViewModels coordenam estado e Services tratam comunicação externa.

## Variáveis públicas

| Variável | Valor local recomendado |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `/api` |
| `NEXT_PUBLIC_MESSAGES_URL` | `/api/messages` |
| `NEXT_PUBLIC_FEATURE_NEW_CHECKOUT` | `false` |

Variáveis com prefixo `NEXT_PUBLIC_` são incorporadas ao bundle e visíveis ao
navegador. Nunca coloque segredos nelas.

## Estado atual de mensagens

O endereço público do microserviço já está reservado, mas o frontend ainda não
possui página ou cliente de conversas. A API de mensagens pode ser exercitada
diretamente pelo Swagger ou por chamadas HTTP.

## Verificação

```bash
npm ci
npm test
npm run build
```

Consulte [Preparação do ambiente](/getting-started) para executar a solução
completa.
