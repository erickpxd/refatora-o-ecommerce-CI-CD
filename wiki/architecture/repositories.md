# Repositórios

[Arquitetura](/architecture) · [Início](/home)

O conteúdo da API e do App foi trocado entre os projetos para permitir o
renomeio posterior. Use as URLs abaixo enquanto os paths não forem atualizados.

| Nome | Path atual | Repositório |
| --- | --- | --- |
| Qatu API | `frontend` | [Abrir projeto](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/frontend) |
| Qatu App | `backend` | [Abrir projeto](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/backend) |
| Qatu Infra | `infrastructure` | [Abrir projeto](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/infrastructure) |
| Qatu Mensagens | `nginx` | [Abrir projeto](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/nginx) |

## Organização local recomendada

```text
quarteto-barbudo/
├── qatu-api/
├── qatu-app/
├── qatu-infra/
└── qatu-mensagens/
```

Essa estrutura é necessária porque o Compose local usa os três repositórios de
aplicação como contextos de build irmãos ao `qatu-infra`.

## Responsabilidade por artefato

| Artefato | Repositório responsável |
| --- | --- |
| Schema e migrations do domínio principal | Qatu API |
| Schema e migrations de conversas | Qatu Mensagens |
| Componentes e páginas React | Qatu App |
| Dockerfile de cada aplicação | O próprio repositório da aplicação |
| Compose, rede, volumes e Nginx | Qatu Infra |
| Documentação transversal | Wiki do grupo |

## Política de dependência

- o frontend depende dos contratos HTTP, não do código dos serviços;
- mensagens não importa módulos nem Prisma Client da API principal;
- infraestrutura referencia serviços, mas não contém o código deles;
- mudanças de contrato devem atualizar esta wiki e os consumidores no mesmo
  ciclo de trabalho.
