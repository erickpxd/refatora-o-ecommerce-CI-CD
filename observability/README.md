# Observabilidade Qatu no MicroK8s

Use o [roteiro na Wiki](https://gitlab.com/groups/jala-university1/cohort-3/PT.CSSA-366.GA.T2.26.M3/SA/quarteto-barbudo/-/wikis/sysadmin/observabilidade) para implantação, teste da notificação, capturas e remoção.

- `observability/` possui estado Terraform próprio e provisiona Collector, Prometheus, kube-state-metrics, Loki, Tempo, Grafana, Alertmanager e Mailpit.
- `terraform/` mantém os recursos Qatu. A opção `telemetry.enabled` monta a configuração de instrumentação nos três serviços e ativa o trajeto distribuído do catálogo.
- `scripts/smoke.sh` gera tráfego e verifica métricas, trace e logs após a implantação. Execute com os port-forwards indicados na Wiki.
- `node observability/runtime/http-telemetry.test.cjs` valida localmente a correlação do trace, a contagem de 5xx e a exclusão de dados sensíveis do evento HTTP.

O namespace e as portas da stack ficam em `variables.tf`. O output `application_telemetry` é a entrada correspondente do Terraform da aplicação. Preserve o estado local da stack durante o exercício e mantenha senhas via variáveis de ambiente.
