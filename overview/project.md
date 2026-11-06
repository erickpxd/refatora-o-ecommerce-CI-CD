# Visão do projeto

[Produto e escopo](/overview) · [Início](/home)

## Contexto acadêmico

O projeto foi desenvolvido na disciplina Desenvolvimento de Software 4 e segue
agora na disciplina Administração de Sistemas, com foco em containers e
publicação de imagens. Consulte [Administração de sistemas](/sysadmin).

## Problema

O Qatu oferece um ambiente digital no qual usuários podem descobrir produtos,
comprar itens, solicitar permissão para vender e administrar seus próprios
anúncios. Administradores controlam a aprovação de novos vendedores.

## Objetivo do MVP

Entregar uma aplicação web funcional que demonstre:

- autenticação e autorização baseadas em papéis;
- catálogo pesquisável;
- gerenciamento de produtos e estoque;
- fluxo de compra com registro de vendas;
- comentários e avaliações;
- aprovação administrativa de vendedores;
- separação do domínio de mensagens em um serviço independente;
- execução local reproduzível com containers;
- verificação automatizada por pipeline.

## Atores

| Ator | Responsabilidades |
| --- | --- |
| Visitante | Consultar catálogo, criar conta e autenticar-se |
| Comprador | Comprar, comentar, avaliar e solicitar perfil de vendedor |
| Vendedor | Criar, editar e remover seus produtos; consultar vendas |
| Administrador | Revisar solicitações de vendedor e administrar produtos |

## Escopo implementado

- cadastro e login com JWT;
- papéis `user`, `seller` e `admin`;
- catálogo com filtros, ordenação e paginação;
- CRUD de produtos com soft delete;
- carrinho no frontend e checkout;
- débito de estoque em transação;
- histórico de compras e vendas;
- comentários e avaliações de produtos;
- solicitação e aprovação de vendedores;
- API de conversas protegida por JWT;
- bancos separados para a API principal e mensagens;
- proxy Nginx para uma origem HTTP única;
- pipelines de teste e build, sem deploy.

## Fora do escopo atual

- pagamento real;
- cálculo de frete e rastreamento;
- recuperação de senha e confirmação por e-mail;
- login social ou provedor IAM externo;
- chat em tempo real por WebSocket;
- interface de chat no frontend;
- notificações push ou por e-mail;
- servidor e deploy de produção.

Consulte [Requisitos e escopo](/overview/requirements) para a rastreabilidade detalhada
e [Limitações e roadmap](/overview/roadmap) para os próximos passos.
