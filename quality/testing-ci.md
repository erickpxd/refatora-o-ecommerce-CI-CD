# Testes e integração contínua

[Qualidade](/quality) · [Início](/home)

## Estratégia

Cada repositório possui pipeline independente. O objetivo atual é detectar
regressões; não existe publicação de imagem nem deploy.

| Repositório | Verificações |
| --- | --- |
| Qatu API | `npm ci`, Prisma generate, Jest e Nest build |
| Qatu App | `npm ci`, Jest e Next build |
| Qatu Mensagens | `npm ci`, Prisma generate, Jest e Nest build |
| Qatu Infra | validação do Docker Compose |

## Baseline verificada

Na revisão de 31 de outubro de 2026:

- Qatu API: **252 testes** aprovados;
- Qatu App: **141 testes** aprovados;
- Qatu Mensagens: **3 testes** aprovados;
- os três builds de aplicação foram concluídos;
- a configuração Compose foi validada sem depender de servidor.

Esses números representam uma fotografia e podem mudar com a evolução do
projeto.

## Pipeline

Todas as pipelines usam um único estágio `verify`. Não há:

- acesso SSH;
- credenciais de servidor;
- Ansible;
- deploy ou rollback;
- publicação no Container Registry.

## Execução local

```bash
npm ci --prefer-offline --no-audit
npm test
npm run build
```

Serviços Prisma também executam:

```bash
npx prisma generate
```

## Critério para merge

Uma merge request pode ser integrada quando:

- a pipeline está verde;
- novos comportamentos possuem testes proporcionais ao risco;
- não há segredos ou artefatos gerados no diff;
- contratos modificados foram atualizados nos consumidores;
- a wiki foi atualizada quando a mudança afeta uso ou arquitetura.

Avisos de lint existentes devem ser tratados separadamente, mas não devem ser
escondidos ou convertidos silenciosamente em sucesso.
