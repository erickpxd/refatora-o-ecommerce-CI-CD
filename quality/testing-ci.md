# Testes e integração contínua

[Qualidade](/quality) · [Início](/home)

## Estratégia

Cada repositório possui pipeline independente. O objetivo atual é detectar
regressões; a pipeline não publica imagens nem faz deploy.

| Repositório | Estágio de testes | Estágio de build |
| --- | --- | --- |
| Qatu API | Jest após Prisma generate | Nest build |
| Qatu App | Jest e Testing Library | Next build |
| Qatu Mensagens | Jest após Prisma generate | Nest build |
| Qatu Infra | Compose config e `nginx -t` | Não aplicável: não há código compilável |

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

Os três repositórios de aplicação possuem estágios explícitos e sequenciais:

1. `test`: instala dependências e executa os testes automatizados;
2. `build`: reinstala de forma reproduzível e compila a aplicação.

O build só começa depois que o estágio de testes termina com sucesso. O
repositório de infraestrutura possui somente o estágio `test`, pois contém
configuração declarativa e não produz binário. Ele valida o Compose e a
configuração do Nginx.

Não há:

- acesso SSH;
- credenciais de servidor;
- Ansible;
- deploy ou rollback;
- publicação automática no Container Registry.

As imagens existentes no registry foram publicadas manualmente na etapa de
[Administração de sistemas](/sysadmin/containers).

Se o Infra passar a produzir uma imagem customizada ou outro artefato, deverá
receber também um estágio `build`.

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
