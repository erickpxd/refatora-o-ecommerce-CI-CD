# Arquitetura

[Voltar ao início](/home)

## Páginas desta seção

1. [Repositórios](/architecture/repositories) — divisão e responsabilidades.
2. [Modelo de dados](/architecture/data-model) — entidades e ownership.
3. [Segurança](/architecture/security) — controles atuais e limitações.
   - [Security Architecture](/architecture/security/design) — Hardening, Zero
     Trust e Microssegmentação para a nuvem.

## Visão geral

```mermaid
flowchart LR
    Browser[Navegador]
    Proxy[Nginx :80]
    App[Qatu App :3001]
    API[Qatu API :3000]
    Msg[Qatu Mensagens :3002]
    APIDB[(PostgreSQL API)]
    MsgDB[(PostgreSQL Mensagens)]

    Browser --> Proxy
    Proxy -->|/| App
    Proxy -->|/api/*| API
    Proxy -->|/api/messages*| Msg
    API --> APIDB
    Msg --> MsgDB
```

O navegador usa uma única origem. O Nginx encaminha páginas para o Next.js e
as chamadas HTTP para o serviço correto.

## Fronteiras

### Qatu App

Responsável por interface, navegação, formulários, carrinho e comunicação HTTP.
Não acessa bancos diretamente.

### Qatu API

É o serviço principal do domínio. Possui usuários, credenciais, produtos,
avaliações, solicitações de vendedor e vendas.

### Qatu Mensagens

Possui apenas conversas. Armazena identificadores de remetente e destinatário,
sem chave estrangeira para o banco principal. Valida o JWT emitido pela API por
meio do mesmo segredo.

### Qatu Infra

Descreve o ambiente local: containers, redes, volumes, bancos e proxy. Não
contém aplicação de negócio nem automação de deploy.

## Fluxo de autenticação

```mermaid
sequenceDiagram
    participant U as Usuário
    participant P as Nginx
    participant A as Qatu API
    participant M as Qatu Mensagens

    U->>P: POST /api/auth/signin
    P->>A: POST /auth/signin
    A-->>U: JWT
    U->>P: GET /api/messages/conversation + Bearer JWT
    P->>M: GET /messages/conversation + Bearer JWT
    M->>M: valida assinatura e participante
    M-->>U: mensagens autorizadas
```

## Decisões arquiteturais

| Decisão | Justificativa |
| --- | --- |
| Quatro repositórios | Isolar ciclos de mudança e responsabilidades |
| Bancos separados | Evitar acesso direto de mensagens ao schema principal |
| JWT compartilhado | Permitir validação local sem chamada síncrona à API |
| Nginx como gateway | Manter uma origem e rotas públicas estáveis |
| Docker Compose local | Reproduzir toda a solução sem servidor externo |
| Pipeline apenas de verificação | O projeto não possui ambiente de produção |

Veja também [Repositórios](/architecture/repositories), [Modelo de dados](/architecture/data-model) e
[Segurança](/architecture/security).
