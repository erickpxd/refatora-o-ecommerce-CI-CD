# Requisitos e escopo

[Produto e escopo](/overview) · [Início](/home)

Esta página diferencia funcionalidades entregues de itens planejados. O status
é baseado no código da branch `main` dos quatro repositórios.

## Requisitos funcionais

| ID | Requisito | Status |
| --- | --- | --- |
| RF-01 | Permitir cadastro de usuário comprador | Implementado |
| RF-02 | Autenticar usuário e emitir JWT | Implementado |
| RF-03 | Exibir catálogo com busca, filtros e paginação | Implementado |
| RF-04 | Permitir que vendedor gerencie seus produtos | Implementado |
| RF-05 | Controlar autorização por papel e propriedade do recurso | Implementado |
| RF-06 | Manter carrinho e concluir compra | Implementado |
| RF-07 | Validar e debitar estoque durante a compra | Implementado |
| RF-08 | Consultar compras e vendas do usuário | Implementado |
| RF-09 | Comentar e avaliar produtos | Implementado |
| RF-10 | Solicitar, aprovar ou rejeitar perfil de vendedor | Implementado |
| RF-11 | Enviar e consultar mensagens privadas | Implementado na API; interface pendente |
| RF-12 | Processar pagamento real | Fora do escopo |
| RF-13 | Calcular frete e rastrear entrega | Fora do escopo |
| RF-14 | Recuperar senha por e-mail | Planejado |
| RF-15 | Disponibilizar chat em tempo real | Planejado |

## Requisitos não funcionais

| ID | Requisito | Evidência atual |
| --- | --- | --- |
| RNF-01 | Código TypeScript nos serviços e no frontend | NestJS e Next.js tipados |
| RNF-02 | Persistência relacional | Dois bancos PostgreSQL |
| RNF-03 | Validação de entrada | DTOs com `class-validator` |
| RNF-04 | Autorização | Guards JWT e de papéis |
| RNF-05 | Execução reproduzível | Dockerfiles e Docker Compose |
| RNF-06 | Testes automatizados | Jest em API, app e mensagens |
| RNF-07 | Verificação contínua | Estágios explícitos de teste e build nas aplicações |
| RNF-08 | Segredos fora do Git | Arquivos `.env.example` sem credenciais reais |
| RNF-09 | Disponibilidade em produção | Não aplicável: não existe servidor atual |

## Regras de negócio principais

1. Novos usuários recebem o papel `user`.
2. Apenas vendedores e administradores criam produtos.
3. Um vendedor só altera seus próprios produtos; administradores possuem
   permissão ampliada.
4. Produtos removidos usam soft delete e deixam de aparecer no catálogo.
5. Não é permitido comprar produto do próprio vendedor.
6. Uma compra não pode misturar produtos de vendedores diferentes.
7. O checkout falha quando não há estoque suficiente.
8. O remetente de uma mensagem é obtido do JWT, não do corpo da requisição.

Para a implementação técnica, consulte [API principal](/components/api) e
[Serviço de mensagens](/components/messages).
