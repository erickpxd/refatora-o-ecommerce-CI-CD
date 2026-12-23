# Guia de contribuição

[Qualidade](/quality) · [Início](/home)

## Gestão do trabalho

As atividades, prioridades e andamento das entregas são acompanhados no
[Kanban do Quarteto Barbudo](https://gitlab.com/groups/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/-/boards#/).

Antes de iniciar uma mudança, confirme a prioridade do item no quadro e mantenha
seu status atualizado durante o desenvolvimento e a revisão.

## Fluxo recomendado

1. Atualize a branch `main` local.
2. Crie uma branch curta a partir dela.
3. Faça mudanças pequenas e coesas.
4. Execute testes e build do repositório alterado.
5. Atualize contratos e documentação.
6. Abra uma merge request.
7. Aguarde revisão e pipeline verde.

## Nomes de branch

```text
feature/descricao-curta
fix/descricao-curta
docs/descricao-curta
refactor/descricao-curta
```

## Commits

Use mensagens objetivas no imperativo, preferencialmente seguindo Conventional
Commits:

```text
feat: add seller approval filter
fix: prevent purchase with insufficient stock
docs: update local environment guide
ci: simplify verification pipeline
```

## Checklist da merge request

- [ ] O código compila.
- [ ] Os testes relevantes passam.
- [ ] A mudança não inclui `.env`, token ou chave.
- [ ] O contrato HTTP continua compatível ou foi versionado.
- [ ] Migrations são aditivas e revisadas.
- [ ] Logs não expõem dados pessoais ou credenciais.
- [ ] A documentação afetada foi atualizada.

## Mudanças entre repositórios

Quando uma alteração envolve mais de um repositório:

1. mantenha compatibilidade temporária sempre que possível;
2. documente a ordem de integração;
3. vincule as merge requests umas às outras;
4. atualize [Arquitetura](/architecture) ou a página técnica correspondente;
5. valide a solução completa pelo Compose.

## Definição de pronto

Uma tarefa está pronta quando o comportamento solicitado funciona, está
testado, documentado e pode ser reproduzido por outro integrante a partir da
branch `main`.
