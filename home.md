# Qatu Marketplace

Documentação oficial do **Qatu**, um marketplace acadêmico que conecta
compradores, vendedores e administradores.

> **Estado atual:** ambiente local com quatro repositórios, duas APIs NestJS,
> uma aplicação Next.js e infraestrutura Docker Compose. Não existe servidor
> de produção nem pipeline de deploy.

## Componentes

| Componente | Responsabilidade | Tecnologia |
| --- | --- | --- |
| Qatu API | Usuários, autenticação, produtos, vendas e aprovação de vendedores | NestJS, Prisma, PostgreSQL |
| Qatu App | Interface web e estado do cliente | Next.js, React, Tailwind CSS |
| Qatu Mensagens | Conversas entre usuários | NestJS, Prisma, PostgreSQL |
| Qatu Infra | Ambiente local, bancos e proxy reverso | Docker Compose, Nginx |

## Comece por aqui

- [[Visão do projeto|project-overview]]
- [[Arquitetura|architecture]]
- [[Preparação do ambiente|getting-started]]
- [[Repositórios|repositories]]
- [[Requisitos e escopo|requirements]]
- [[Testes e integração contínua|testing-and-ci]]

## Documentação técnica

- [[API principal|api-reference]]
- [[Aplicação web|web-application]]
- [[Serviço de mensagens|messages-service]]
- [[Infraestrutura local|infrastructure]]
- [[Modelo de dados|data-model]]
- [[Segurança|security]]

## Processo de trabalho

- [[Guia de contribuição|contribution-guide]]
- [[Limitações e roadmap|roadmap]]
- [[Glossário|glossary]]

## Princípios desta wiki

1. Documentar somente comportamentos existentes ou marcar claramente o que é
   planejado.
2. Nunca publicar senhas, tokens, chaves privadas ou arquivos `.env` reais.
3. Usar os slugs das páginas nos links internos.
4. Atualizar a documentação no mesmo ciclo da mudança de código.

Última revisão estrutural: **31 de outubro de 2026**.
