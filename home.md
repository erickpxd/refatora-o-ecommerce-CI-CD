# Qatu Marketplace

Documentação oficial do **Qatu**, um marketplace acadêmico que conecta
compradores, vendedores e administradores.

> **Estado atual:** ambiente local com quatro repositórios, duas APIs NestJS,
> uma aplicação Next.js e infraestrutura Docker Compose. As imagens da API e do
> App estão publicadas no GitLab Container Registry. Não existe servidor de
> produção nem pipeline de deploy.

## Contexto acadêmico

O Qatu foi construído na disciplina **Desenvolvimento de Software 4**. Agora o
grupo trabalha com o mesmo projeto na disciplina **Administração de Sistemas**,
e por isso as imagens dos serviços passaram a ser versionadas no GitLab
Container Registry. Veja [Administração de sistemas](/sysadmin).

## Acesso rápido

- **[Kanban do Quarteto Barbudo](https://gitlab.com/groups/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/-/boards#/)** — planejamento e acompanhamento das atividades no GitLab.

## Ordem de leitura

1. **[Preparação do ambiente](/getting-started)** — clone e execute o projeto.
2. **[Produto e escopo](/overview)** — entenda objetivos, requisitos e roadmap.
3. **[Arquitetura](/architecture)** — conheça fronteiras, dados e segurança.
4. **[Componentes](/components)** — consulte cada aplicação e serviço.
5. **[Qualidade](/quality)** — testes, pipeline e contribuição.
6. **[Administração de sistemas](/sysadmin)** — imagens, containers e registry.
7. **[Referência](/reference)** — glossário e consulta rápida.

## Estrutura da documentação

| Seção | Conteúdo prioritário |
| --- | --- |
| [Produto e escopo](/overview) | Visão, requisitos e limitações |
| [Arquitetura](/architecture) | Repositórios, modelo de dados e segurança |
| [Componentes](/components) | API, frontend, mensagens e infraestrutura |
| [Qualidade](/quality) | Testes, CI e processo de contribuição |
| [Administração de sistemas](/sysadmin) | Build, `docker run`, Compose e Container Registry |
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

Última revisão estrutural: **6 de novembro de 2026**.
