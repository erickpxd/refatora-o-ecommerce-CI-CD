# Qatu Marketplace — CI/CD e infraestrutura

O Qatu é um marketplace acadêmico para cadastro de produtos, compras, vendas e
conversas entre usuários. Este monorepo reúne a aplicação web, a API do
marketplace, o serviço de mensagens e a infraestrutura usada para testar,
empacotar e implantar a stack.

## Componentes

| Diretório | Responsabilidade | Tecnologias |
| --- | --- | --- |
| [`frontend/`](frontend/README.md) | Loja, catálogo, área do vendedor e interface de conversas | Next.js, React, Tailwind CSS |
| [`backend/`](backend/README.md) | Autenticação, usuários, produtos, vendas e pedidos | NestJS, Prisma, PostgreSQL |
| [`messages/`](messages/README.md) | Conversas entre usuários, com persistência própria | NestJS, Prisma, PostgreSQL |
| [`infrastructure/`](infrastructure/README.md) | Ambiente local, proxy reverso e deploy | Docker Compose, Nginx, Terraform, MicroK8s |
| [`wiki/`](wiki/home.md) | Arquitetura, práticas de qualidade e documentação de operação | Markdown |

## Arquitetura

```mermaid
flowchart LR
    U["Navegador"] --> P["Proxy Nginx"]
    P -->|"/"| W["Frontend"]
    P -->|"/api/"| A["API do marketplace"]
    P -->|"/api/messages"| M["Serviço de mensagens"]
    A --> D1[("PostgreSQL do marketplace")]
    M --> D2[("PostgreSQL de mensagens")]
```

A API e o serviço de mensagens têm bancos separados. O serviço de mensagens
valida os tokens JWT emitidos pela API.

## Executar localmente

Com Docker Engine e Docker Compose instalados, rode na raiz do monorepo.

```bash
cd infrastructure
cp -n env/dev.env.example env/dev.env
docker compose --env-file env/dev.env -f docker-compose.dev.yml up -d --build
docker compose --env-file env/dev.env -f docker-compose.dev.yml ps
```

- **Aplicação pelo proxy** — [localhost](http://localhost/)
- **Catálogo pela API** — [localhost/api/products/all](http://localhost/api/products/all)
- **Swagger da API** — [localhost:3000/api/docs](http://localhost:3000/api/docs)
- **Saúde do serviço de mensagens** — [localhost:3002/health](http://localhost:3002/health)

Os valores de exemplo são para desenvolvimento local. As instruções de seed e
testes estão nos READMEs de cada componente.

Para derrubar a stack e preservar os volumes locais, rode a partir de
`infrastructure/`.

```bash
docker compose --env-file env/dev.env -f docker-compose.dev.yml down
```

## CI/CD

Os pipelines de origem do GitLab ficam ao lado dos respectivos componentes.
Eles cobrem lint, testes, build e publicação de imagens. O pipeline de
infraestrutura usa Terraform para validar, planejar e aplicar mudanças no
MicroK8s conforme o ambiente configurado. Consulte o [guia da
infraestrutura](infrastructure/README.md) para os detalhes de CI/CD, Azure
e autoscaling.

## Documentação

- [Visão geral e navegação da wiki](wiki/home.md)
- [Arquitetura e fronteiras dos componentes](wiki/architecture.md)
- [Testes e pipeline](wiki/quality/testing-ci.md)
- [Kubernetes e autoscaling](wiki/sysadmin/kubernetes-autoscaling.md)
