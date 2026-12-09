# Resultados reais — Atividade 2 (09/12/2026)

Ambiente: Kind 0.33.0 / Kubernetes 1.36.4, um nó local no WSL QatuAtividade2, SSD C:. Terraform 1.9.8 / provider Kubernetes 2.38.0. Metrics Server 0.9.1.

Coleta UTC: 2026-12-09T15:01:39.943123+00:00 até 2026-12-09T15:11:51.597193+00:00.

Carga: k6 0.57.0; 40 usuários virtuais por serviço por quatro minutos; seis minutos de observação após a carga. Amostras a cada 15 segundos.

| Serviço | Inicial | Pico | Final | Tempo até 3 prontas | Retorno a 1 após início da recuperação |
|---|---:|---:|---:|---:|---:|
| api | 1 | 3 | 1 | 77.4 s | 212.8 s |
| frontend | 1 | 3 | 1 | 77.4 s | 197.5 s |

Os tempos têm a resolução da coleta (~15 s) e incluem a preparação do Job, no caso do tempo até o pico. O marco de recuperação é a primeira coleta após o Job concluir, não o instante exato da última requisição.

## HTTP

- 189.585 requisições; zero falhas e 100% dos checks HTTP 200.
- API: 78.707 requisições. Frontend: 110.878 requisições.
- Taxa agregada: 789,73 req/s; média 101,18 ms; p95 196,57 ms; máximo 4,49 s.
- Banco inicialmente vazio. Resultados não representam um teste de capacidade de produção.

## Terraform e CI/CD

- `fmt`, `validate` e dois testes Terraform passaram localmente.
- `apply`: 19 recursos criados.
- `plan -detailed-exitcode` com três réplicas por aplicação: código 0, `No changes`; o HPA manteve controle das réplicas.
- Frontend e API pelo NodePort: HTTP 200.
- Código HPA executado: commit `3ec63668a901b2d9707940b4f8e3958a3a0b1418`.
- MR infrastructure !5 em rascunho; pipelines 3175523386 e 3175523419 criados. Status remoto não verificado: API retorna HTTP 403 por escopo insuficiente.
- Não houve merge na main nem deployment confirmado no MicroK8s do grupo.

## Evidências

- [Série temporal CSV](results/2026-12-09-autoscaling.csv)
- [Resultado do verificador](results/2026-12-09-summary.json)
- [Sumário k6](results/2026-12-09-k6-summary.txt)

Os JSONs completos dos snapshots, capturas e logs de execução ficam na pasta local `evidence/`, ignorada pelo Git. O CSV contém apenas métricas e réplicas, sem Secrets.
