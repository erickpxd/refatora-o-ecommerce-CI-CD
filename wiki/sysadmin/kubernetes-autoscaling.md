# Deployment Kubernetes e autoscaling — Atividade 2

[Administração de sistemas](/sysadmin) · [Infraestrutura](/components/infrastructure)

## Migração e organização

A infraestrutura existente já descrevia namespace, Secrets, ConfigMap, volumes persistentes, Deployments e Services em Terraform com o provider `hashicorp/kubernetes`. A atividade amplia essa base com HPA para a API NestJS e para o frontend Next.js, mantendo o proxy Nginx, o serviço de mensagens e os dois bancos PostgreSQL.

Os nomes dos repositórios são históricos: `frontend` contém a API; `backend` contém a aplicação Next.js; `nginx` contém o serviço de mensagens. No Kubernetes, os nomes são `api`, `frontend` e `messages`, respectivamente.

O namespace é `qatu`. Os serviços internos usam `ClusterIP`; o proxy expõe o NodePort `30080`. As rotas são `/` para o frontend, `/api/` para a API e `/api/messages` para mensagens. O estado Terraform é armazenado no próprio cluster, em Secret no namespace `kube-system`.

## Políticas de escalamento

| Parâmetro | API | Frontend |
|---|---|---|
| Recurso | HPA autoscaling/v2 | HPA autoscaling/v2 |
| CPU alvo | 60% do request | 60% do request |
| Mínimo / máximo | 1 / 3 réplicas | 1 / 3 réplicas |
| CPU request / limit | 100m / 500m | 100m / 500m |
| Memória request / limit | 128Mi / 512Mi | 128Mi / 512Mi |
| Subida | Até 1 pod a cada 30 s | Até 1 pod a cada 30 s |
| Redução | Até 1 pod a cada 60 s | Até 1 pod a cada 60 s |
| Estabilização na redução | 120 s | 120 s |

O alvo de 60% representa aproximadamente 60m de CPU por pod. Os requests são a referência usada pelo HPA, além de participarem do agendamento. Limits limitam o consumo do container; não constituem a base da porcentagem de utilização do HPA.

O Terraform ignora alterações em `spec.replicas` dos Deployments escalados, permitindo que o HPA controle esse valor após a criação. Alterações dos limites de escala devem ser feitas nas variáveis `autoscaling`, não no campo antigo `replicas` para API/frontend.

O Metrics Server precisa estar operacional. Verificar `kubectl top pods -n qatu` e a condição `ScalingActive` de ambos os HPAs. Métricas `<unknown>` indicam que o teste ainda não pode comprovar o escalamento.

## CI/CD

1. `validate:terraform`: inicialização sem backend, formatação, validação e testes Terraform com provider simulado. Testa políticas esperadas, CPU requests e rejeição de limites inválidos.
2. `terraform:plan`: prepara o plano salvo. Artifacts restritos a Maintainers porque o plano binário contém valores sensíveis.
3. `terraform:apply`: na `main`, aplica exatamente `tfplan`, reinicia as aplicações para carregar as tags existentes e aguarda os rollouts.
4. `verify:deployment`: confere os recursos, os dois HPAs ativos, métricas e respostas HTTP.
5. `verify:autoscaling`: executado quando `RUN_AUTOSCALING_TEST=true` na `main`; usa Python 3 e um Job k6 e publica os dados do teste como artifacts.

As imagens originais ainda usam `latest`. O plano salvo estabiliza as ações Terraform, mas não congela o conteúdo de uma tag mutável. Para uma promoção totalmente reprodutível, o grupo deve passar imagens por digest ou tag imutável.

## Método de teste

O script `scripts/test-autoscaling.py` cria carga HTTP nos Services internos da API e frontend, com 40 usuários virtuais por serviço durante quatro minutos. Salva snapshots completos dos HPAs e Deployments a cada 15 segundos; encerra a carga e observa seis minutos de recuperação.

Critérios: resposta HTTP com menos de 1% de erros por serviço; ambos partindo de uma réplica pronta, aumentando sob carga e retornando a uma réplica pronta. O script retorna erro se algum critério falhar. O ensaio deve ocorrer sem outro tráfego concorrente. Resultados ficam em `samples.jsonl`, `load.log` e `summary.json`.

O laboratório local usa Kind, Docker e Metrics Server. Os mesmos recursos Terraform são aplicados, alterando contexto, StorageClass (`standard`), imagens locais e política de pull. O guia reproduzível fica em `infrastructure/local/README.md`. A opção `--kubelet-insecure-tls` do manifesto local atende apenas ao certificado de laboratório; não é configuração recomendada para o cluster do grupo.

## Estado de validação

Em 09/12/2026, `terraform fmt`, `terraform validate` e os dois testes de contrato passaram localmente. O YAML do pipeline foi parseado com sucesso. O Terraform criou 19 recursos no cluster local; frontend e API responderam HTTP 200 pelo NodePort. Durante a carga, ambos os Deployments chegaram a três réplicas prontas. Um `terraform plan -detailed-exitcode` nessa condição retornou código 0 e `No changes`, comprovando que o Terraform não tenta reverter a decisão do HPA.

O verificador terminou com código 0: carga HTTP, aumento e redução das réplicas aprovados para ambos os serviços. Coleta de 15:01:39 a 15:11:51 UTC em 09/12/2026.

| Serviço | Inicial | Pico | Final | Tempo até 3 prontas | Retorno a 1 após início da recuperação |
|---|---:|---:|---:|---:|---:|
| API | 1 | 3 | 1 | 77,4 s | 212,8 s |
| Frontend | 1 | 3 | 1 | 77,4 s | 197,5 s |

Foram concluídas **189.585 requisições, sem falhas HTTP**, sendo 78.707 para a API e 110.878 para o frontend. A taxa agregada foi de 789,73 req/s; latência média de 101,18 ms, p95 de 196,57 ms e máximo de 4,49 s. Os tempos de escalamento têm resolução aproximada de 15 segundos; o tempo até o pico inclui a preparação do Job. O banco inicial estava vazio e a carga ocorreu dentro do cluster: esses números não são uma garantia de capacidade em produção.

A série temporal CSV, o sumário k6 e o resultado JSON estão em [resultados versionados](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/infrastructure/-/blob/feature/atividade2-hpa/docs/atividade2-resultados.md).

Não há comprovação de pipeline remoto verde nesta atualização. O teste local não comprova deployment no MicroK8s do grupo.

O primeiro ambiente Docker Desktop estava no disco H: e apresentou espera intensa por I/O, causando timeouts de bootstrap. A execução funcional usa um WSL 2 separado (`QatuAtividade2`), com disco no SSD C:, Alpine 3.25 e Docker 29.10.1. O Kind 0.33.0 criou integralmente o cluster Kubernetes 1.36.4, incluindo CNI e StorageClass; Terraform 1.9.8 e provider Kubernetes 2.38.0 aplicaram a infraestrutura. O Metrics Server 0.9.1 foi carregado após corrigir a resolução DNS exclusiva desse laboratório.

Código publicado em [infrastructure !5](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/infrastructure/-/merge_requests/5), em rascunho. O primeiro commit é `3ec63668a901b2d9707940b4f8e3958a3a0b1418`. Os pipelines [3175523386](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/infrastructure/-/pipelines/3175523386) e [3175523419](https://gitlab.com/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/infrastructure/-/pipelines/3175523419) foram criados para esse commit. A credencial disponível não permite consultar o resultado dos jobs pela API (HTTP 403, escopo insuficiente).

## Análise técnica

O HPA aumenta o número de pods, não a capacidade do nó. Um cluster de nó único continua limitado por CPU, memória e disco desse nó. O teto de três réplicas limita o consumo do laboratório; não garante capacidade para qualquer carga. A estabilização reduz oscilações, mas também atrasa a redução. Métricas têm atraso de coleta, por isso não se espera escalamento instantâneo.

O ensaio atinge os Services diretamente para medir cada aplicação. Os testes de fumaça pelo NodePort verificam separadamente o caminho pelo proxy. Bancos PostgreSQL e mensagens permanecem sem HPA nesta atividade; aumentar réplicas de banco sem estratégia de replicação não é equivalente a escalar aplicações stateless.

## Evidências para a entrega

- Estado do nó, namespace, Deployments, pods e Services.
- HPA em repouso, durante carga e após recuperação, incluindo utilização e réplicas.
- Sumário HTTP e série temporal do ensaio.
- Commit/MR dos arquivos Terraform e pipeline; execução real do pipeline identificada pelo status observado.
- Esta página e a análise das limitações.

Referências: [HPA](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/), [Kind](https://kind.sigs.k8s.io/docs/user/quick-start/) e [Metrics Server](https://github.com/kubernetes-sigs/metrics-server/releases/tag/v0.9.1).
