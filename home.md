# Qatu Marketplace

Documentação oficial do **Qatu**, um marketplace acadêmico que conecta
compradores, vendedores e administradores.

> **Estado atual:** ambiente local com quatro repositórios, duas APIs NestJS,
> uma aplicação Next.js e infraestrutura Docker Compose. Não existe servidor
> de produção nem pipeline de deploy.

## Acesso rápido

- **[Kanban do Quarteto Barbudo](https://gitlab.com/groups/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/-/boards#/)** — planejamento e acompanhamento das atividades no GitLab.

## Ordem de leitura

1. **[Preparação do ambiente](/getting-started)** — clone e execute o projeto.
2. **[Produto e escopo](/overview)** — entenda objetivos, requisitos e roadmap.
3. **[Arquitetura](/architecture)** — conheça fronteiras, dados e segurança.
4. **[Componentes](/components)** — consulte cada aplicação e serviço.
5. **[Qualidade](/quality)** — testes, pipeline e contribuição.
6. **[Referência](/reference)** — glossário e consulta rápida.

## Estrutura da documentação

| Seção | Conteúdo prioritário |
| --- | --- |
| [Produto e escopo](/overview) | Visão, requisitos e limitações |
| [Arquitetura](/architecture) | Repositórios, modelo de dados e segurança |
| [Componentes](/components) | API, frontend, mensagens e infraestrutura |
| [Qualidade](/quality) | Testes, CI e processo de contribuição |
| [Referência](/reference) | Termos e conceitos do projeto |

## Componentes do sistema

| Componente | Responsabilidade | Tecnologia |
| --- | --- | --- |
| Qatu API | Usuários, autenticação, produtos, vendas e aprovação de vendedores | NestJS, Prisma, PostgreSQL |
| Qatu App | Interface web e estado do cliente | Next.js, React, Tailwind CSS |
| Qatu Mensagens | Conversas entre usuários | NestJS, Prisma, PostgreSQL |
| Qatu Infra | Ambiente local, bancos e proxy reverso | Docker Compose, Nginx |

## Princípios desta wiki

1. Documentar somente comportamentos existentes ou marcar claramente o que é
   planejado.
2. Nunca publicar senhas, tokens, chaves privadas ou arquivos `.env` reais.
3. Usar caminhos absolutos da wiki nos links internos.
4. Atualizar a documentação no mesmo ciclo da mudança de código.

Última revisão estrutural: **31 de outubro de 2026**.
