# Security Architecture — Design de Segurança

[Segurança](/architecture/security) · [Arquitetura](/architecture) · [Início](/home)

## 1. Objetivo

Este documento define como a infraestrutura do Qatu deverá ser protegida antes
de qualquer implantação em nuvem. Ele é um **design de segurança**: separa os
controles já existentes das medidas que ainda precisam ser implementadas.

O planejamento cobre os três requisitos do Tópico 5 do Capstone Project:

1. hardening de hosts, imagens e containers;
2. aplicação de Zero Trust;
3. microssegmentação da rede.

O Qatu não utiliza Redis nem MQTT. Esses componentes não aparecem no desenho
porque documentar serviços inexistentes criaria uma arquitetura incorreta.

## 2. Escopo e ativos protegidos

| Ativo | Risco principal | Proteção esperada |
| --- | --- | --- |
| Contas de usuário | Roubo de credenciais e elevação de privilégio | Argon2, JWT, RBAC e proteção contra abuso |
| Dados de produtos e vendas | Alteração ou exposição indevida | Autorização, banco privado e backups |
| Conversas | Leitura por terceiros | Autorização por participante e banco isolado |
| Segredos | Vazamento pelo Git ou logs | Secret manager, rotação e acesso mínimo |
| Imagens de container | Dependências vulneráveis | Imagens mínimas, pinning e scanning |
| Pipeline GitLab | Execução ou alteração não autorizada | MFA, branches protegidas e revisão |
| Bancos PostgreSQL | Acesso público, perda ou exfiltração | Rede privada, credenciais exclusivas e criptografia |

## 3. Princípios adotados

- negar por padrão e permitir somente fluxos necessários;
- autenticar e autorizar toda requisição protegida;
- conceder o menor privilégio possível;
- separar os bancos e identidades dos serviços;
- não confiar em um serviço apenas porque ele está na rede interna;
- registrar eventos relevantes sem gravar senhas ou tokens;
- tratar infraestrutura e políticas como código revisável;
- comprovar controles com testes e evidências.

## 5.1. Hardening

Hardening reduz a superfície de ataque dos sistemas operacionais, imagens,
containers e serviços do Qatu.

### Medidas planejadas

| Nº | Medida | Aplicação no Qatu | Estado |
| ---: | --- | --- | --- |
| 1 | Imagens mínimas e versões controladas | Usar imagens oficiais `node:20-alpine`, `nginx:alpine` e `postgres:15-alpine`; fixar versões ou digests antes da nuvem | Parcial |
| 2 | Atualizações e scanning | Renovate ou Dependabot para dependências e scanner de imagem/SBOM na CI | Planejado |
| 3 | Containers sem root | API, app e mensagens devem executar com UID dedicado, sem usuário root | Implementado nas aplicações |
| 4 | Remoção de privilégios | Aplicar `no-new-privileges`, remover Linux capabilities, filesystem somente leitura e `/tmp` temporário | Planejado |
| 5 | Serviços e portas mínimos | Publicar somente HTTPS; não expor portas 3000, 3001, 3002 ou 5432 à internet | Planejado para nuvem |
| 6 | Firewall com deny-by-default | Permitir entrada 443 no gateway e somente fluxos internos descritos neste documento | Planejado |
| 7 | Gestão de segredos | Armazenar JWT, senhas de banco e chaves em secret manager; proibir segredos em Git e imagens | Parcial |
| 8 | HTTPS/TLS | Terminar TLS no gateway com certificado válido; redirecionar HTTP para HTTPS | Planejado |
| 9 | Bancos endurecidos | Usuário exclusivo por serviço, volume criptografado, backup, restore testado e logs de acesso | Planejado |
| 10 | Proteção da aplicação | Rate limiting, limites de payload, headers seguros e timeouts no proxy | Planejado |
| 11 | Logs seguros | Centralizar falhas de login, negações e ações administrativas sem dados sensíveis | Planejado |
| 12 | Host mínimo | Desabilitar serviços desnecessários, restringir SSH e aplicar patches automáticos de segurança | Aplicável quando houver servidor |

O requisito mínimo de cinco medidas é atendido pelos itens acima. Antes da
nuvem, os itens 4 a 9 são bloqueadores de segurança.

### Configuração esperada dos containers

```yaml
services:
  api:
    read_only: true
    security_opt:
      - no-new-privileges:true
    cap_drop:
      - ALL
    tmpfs:
      - /tmp
```

Essa configuração é uma referência para a futura infraestrutura de nuvem. Ela
deve ser testada porque algumas migrations ou bibliotecas podem exigir caminhos
graváveis específicos.

### Exposição de portas

No ambiente local, portas de aplicação e banco são publicadas para facilitar o
desenvolvimento. Isso **não** deve ser copiado para produção. Na nuvem:

- somente o gateway publica `443`;
- serviços de aplicação usam portas privadas;
- PostgreSQL não possui IP público;
- acesso administrativo exige VPN, bastion ou mecanismo equivalente com MFA;
- SSH direto da internet permanece bloqueado.

## 5.2. Zero Trust

O Qatu adotará o princípio **nunca confiar implicitamente; sempre verificar**.
A localização na rede não substitui identidade, autorização ou auditoria.

### Identidades e acessos

| Identidade | Controle planejado |
| --- | --- |
| Integrante da equipe | Conta individual no GitLab, MFA obrigatório e sem compartilhamento de credenciais |
| Revisor | Permissão de merge conforme papel e branch protegida |
| Administrador de nuvem | Conta individual, MFA e acesso temporário auditado |
| Qatu API | Identidade de workload e credencial exclusiva do banco principal |
| Qatu Mensagens | Identidade de workload e credencial exclusiva do banco de mensagens |
| Pipeline | Token de escopo mínimo, sem acesso permanente ao ambiente |
| Usuário do marketplace | JWT validado em toda rota protegida e autorização por papel/recurso |

### Autenticação

- MFA será obrigatório no GitLab e no provedor de nuvem;
- senhas do marketplace continuam protegidas com Argon2;
- tokens devem ter expiração curta e validação de assinatura;
- refresh token e revogação serão projetados antes de produção;
- contas técnicas não podem ser usadas por pessoas.

### Autorização

- papéis `user`, `seller` e `admin` continuam sendo validados pelos guards;
- autorização por papel não substitui a verificação de propriedade do recurso;
- mensagens só podem ser consultadas por remetente ou destinatário;
- cada serviço acessa somente seu banco;
- alterações de produção exigirão revisão e aprovação de ambiente;
- permissões administrativas devem ser temporárias quando possível.

### Verificação contínua

```mermaid
sequenceDiagram
    participant U as Usuário
    participant G as Gateway
    participant S as Serviço
    participant D as Banco privado

    U->>G: Requisição HTTPS + JWT
    G->>G: TLS, limites e política de entrada
    G->>S: Encaminha identidade e contexto
    S->>S: Valida assinatura, expiração, papel e recurso
    alt autorizado
        S->>D: Usa credencial exclusiva do workload
        D-->>S: Resultado permitido
        S-->>U: Resposta
    else negado
        S-->>U: 401 ou 403
        S->>S: Registra evento sem token
    end
```

Cada requisição protegida deve repetir as verificações. Um login anterior ou o
fato de a chamada vir de uma rede interna não concede acesso permanente.

### Evolução do JWT entre serviços

Hoje API e mensagens compartilham `JWT_SECRET`. Para reduzir o impacto de um
vazamento, o desenho recomendado para produção é assinatura assimétrica:

- a API de autenticação mantém somente a chave privada;
- mensagens recebe apenas a chave pública ou consulta um endpoint JWKS;
- a rotação usa identificador de chave (`kid`);
- emissor (`iss`) e audiência (`aud`) são validados.

### Auditoria

Devem ser registrados:

- logins bem-sucedidos e falhos;
- bloqueios por autorização;
- mudanças de papel;
- aprovação ou rejeição de vendedor;
- ações administrativas;
- alteração de segredo ou política;
- atividade de pipeline e mudanças de infraestrutura.

Logs não devem conter senha, JWT completo, cookie, chave ou conteúdo privado de
mensagem.

## 5.3. Microssegmentação

Microssegmentação divide a infraestrutura em zonas e aplica regras explícitas
entre workloads. O comprometimento de um container não deve liberar acesso aos
demais bancos ou serviços.

### Arquitetura de rede planejada

```mermaid
flowchart TB
    Internet((Internet))

    subgraph Edge[Zona pública / edge]
        Gateway[Nginx ou Load Balancer\nHTTPS 443]
    end

    subgraph AppNet[Zona privada de aplicação]
        Web[Qatu App\n3001]
        API[Qatu API\n3000]
        Msg[Qatu Mensagens\n3002]
    end

    subgraph ApiData[Zona privada de dados da API]
        APIDB[(PostgreSQL API\n5432)]
    end

    subgraph MsgData[Zona privada de dados de mensagens]
        MsgDB[(PostgreSQL Mensagens\n5432)]
    end

    Internet -->|HTTPS 443| Gateway
    Gateway -->|HTTP privado 3001| Web
    Gateway -->|HTTP privado 3000| API
    Gateway -->|HTTP privado 3002| Msg
    API -->|PostgreSQL 5432| APIDB
    Msg -->|PostgreSQL 5432| MsgDB
```

As setas representam as únicas comunicações permitidas. Todo fluxo ausente é
negado por padrão.

### Matriz de comunicação

| Origem | Destino | Porta/protocolo | Decisão | Justificativa |
| --- | --- | --- | --- | --- |
| Internet | Gateway | HTTPS 443 | Permitir | Único ponto público |
| Internet | App, API ou Mensagens | 3001, 3000, 3002 | Bloquear | Serviços internos |
| Internet | Qualquer PostgreSQL | 5432 | Bloquear | Banco sem exposição pública |
| Gateway | Qatu App | TCP 3001 privado | Permitir | Entrega da interface |
| Gateway | Qatu API | TCP 3000 privado | Permitir | Rotas `/api/*` |
| Gateway | Qatu Mensagens | TCP 3002 privado | Permitir | Rotas `/api/messages*` |
| Qatu API | PostgreSQL API | TCP 5432 | Permitir | Persistência do domínio principal |
| Qatu API | PostgreSQL Mensagens | Qualquer | Bloquear | Violaria ownership de dados |
| Qatu Mensagens | PostgreSQL Mensagens | TCP 5432 | Permitir | Persistência de conversas |
| Qatu Mensagens | PostgreSQL API | Qualquer | Bloquear | Violaria ownership de dados |
| Qatu App | Bancos | Qualquer | Bloquear | Frontend não acessa dados diretamente |
| API | Mensagens | Qualquer | Bloquear por padrão | Liberar somente com contrato futuro explícito |
| Mensagens | API | Qualquer | Bloquear por padrão | Evitar dependência lateral implícita |
| Internet | SSH | TCP 22 | Bloquear | Administração por canal privado e MFA |

### Redes planejadas

| Rede | Membros | Regra |
| --- | --- | --- |
| `edge-net` | gateway | recebe tráfego público somente em 443 |
| `app-net` | gateway, app, API e mensagens | permite apenas portas dos serviços |
| `api-data-net` | API e PostgreSQL API | nenhuma outra aplicação participa |
| `messages-data-net` | mensagens e PostgreSQL mensagens | nenhuma outra aplicação participa |
| `management-net` | ferramentas administrativas aprovadas | acesso temporário e auditado |

No Docker Compose de produção futuro, os bancos não devem declarar `ports:`.
Cada banco participa somente da sua rede de dados.

## 6. Controles de nuvem

O desenho é independente do provedor. Quando a nuvem for escolhida, os
controles devem ser traduzidos para recursos equivalentes:

- security groups, NSGs ou firewall rules com deny-by-default;
- sub-redes públicas apenas para o gateway;
- sub-redes privadas para aplicações e dados;
- banco gerenciado sem endpoint público;
- secret manager e KMS;
- WAF ou rate limiting no ponto de entrada;
- logs de auditoria e métricas centralizados;
- backups criptografados e restauração testada.

## 7. Evidências e critérios de aceite

| Controle | Evidência esperada |
| --- | --- |
| Superfície pública | Varredura externa mostra apenas HTTPS 443 |
| Bancos privados | Teste externo à porta 5432 falha |
| Container sem root | Inspeção mostra UID não root |
| Privilégios mínimos | Capabilities removidas e `no-new-privileges` ativo |
| Segmentação | API não conecta ao banco de mensagens e vice-versa |
| Autorização | Testes retornam 401 sem identidade e 403 sem permissão |
| Segredos | Scanner de repositório não encontra credenciais |
| Dependências | Pipeline gera SBOM e relatório de vulnerabilidades |
| TLS | Certificado válido e HTTP redirecionado para HTTPS |
| Backup | Evidência de restauração bem-sucedida |
| Auditoria | Eventos críticos aparecem no sistema de logs |

## 8. Plano de implementação priorizado

### P0 — antes de criar o ambiente de nuvem

- [ ] escolher provedor, regiões e sub-redes;
- [ ] implementar as quatro zonas de rede;
- [ ] garantir que bancos não tenham endereço público;
- [ ] criar identidades e credenciais separadas por serviço;
- [ ] configurar secret manager e rotação;
- [ ] habilitar MFA e branches protegidas;
- [ ] definir imagens mínimas e scanning obrigatório;
- [ ] aplicar TLS no gateway.

### P1 — antes de qualquer acesso público

- [ ] aplicar `no-new-privileges`, `cap_drop` e filesystem somente leitura;
- [ ] configurar rate limiting e limites de payload;
- [ ] implementar logs centralizados e alertas;
- [ ] implementar backup e testar restauração;
- [ ] substituir segredo JWT compartilhado por assinatura assimétrica;
- [ ] testar as regras de segmentação e autorização.

### P2 — melhoria contínua

- [ ] automatizar rotação de credenciais;
- [ ] revisar acessos periodicamente;
- [ ] executar testes de invasão autorizados;
- [ ] revisar ameaças a cada mudança de arquitetura;
- [ ] documentar e exercitar resposta a incidentes.

## 9. Resumo da entrega

| Parte | Entrega do grupo |
| --- | --- |
| Hardening | Doze medidas documentadas, com aplicação e estado |
| Zero Trust | Estratégia de identidade, MFA, RBAC, privilégio mínimo, validação contínua e auditoria |
| Microssegmentação | Diagrama, zonas de rede e matriz de fluxos permitidos e bloqueados |

Este documento deve ser revisado antes da implementação em nuvem e atualizado
com evidências depois que cada controle for aplicado.
