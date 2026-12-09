# Administração de sistemas

[Voltar ao início](/home)

## Contexto

O Qatu foi construído na disciplina **Desenvolvimento de Software 4**, onde
foram entregues as aplicações, os testes e o ambiente local com Docker Compose.

O grupo agora continua o projeto na disciplina **Administração de Sistemas**.
Nesta etapa o foco deixa de ser o código de negócio e passa a ser a operação:
empacotar os serviços em imagens, executá-los de forma imperativa e declarativa
e versionar essas imagens no **GitLab Container Registry**.

## Páginas desta seção

1. [Containers e Container Registry](/sysadmin/containers) — build, `docker run`,
   Docker Compose e publicação das imagens no registry do grupo.
2. [Observabilidade no MicroK8s](/sysadmin/observabilidade) — métricas, logs, rastreios e alertas com Terraform.
3. [Kubernetes e autoscaling — Atividade 2](/sysadmin/kubernetes-autoscaling) — HPA, CI/CD e ensaio de carga.

## O que mudou em relação ao projeto original

| Antes (Desenvolvimento de Software 4) | Agora (Administração de Sistemas) |
| --- | --- |
| Imagens geradas apenas localmente pelo Compose | Imagens com tag de versão publicadas no Container Registry |
| Execução somente declarativa (`docker compose`) | Execução imperativa (`docker run`) e declarativa |
| Nenhum artefato publicado | Imagens da API e do App disponíveis para outros ambientes |

Os repositórios de aplicação possuem etapas de teste, build e empacotamento.
A infraestrutura possui validação, plano, deployment e verificação Kubernetes;
a Atividade 2 acrescenta HPA e ensaio de escalamento. Consulte o estado de
execução e as limitações em [Kubernetes e autoscaling](/sysadmin/kubernetes-autoscaling).
