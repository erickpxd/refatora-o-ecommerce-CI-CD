# Limitações e roadmap

[Produto e escopo](/overview) · [Início](/home)

Esta lista registra oportunidades; não representa compromisso de prazo.

## Prioridade alta

- [ ] Integrar a interface web ao serviço de mensagens.
- [ ] Validar a existência do destinatário sem compartilhar banco.
- [ ] Criar processo seguro para migrar mensagens legadas.
- [ ] Atualizar dependências com vulnerabilidades conhecidas.
- [ ] Corrigir avisos de hooks e imagens no Next.js.
- [ ] Adicionar rate limiting e proteção contra brute force.

## Prioridade média

- [ ] Adicionar testes de integração do gateway Nginx à pipeline.
- [ ] Publicar a imagem do serviço de mensagens no Container Registry.
- [ ] Automatizar build e push das imagens na pipeline.
- [ ] Ampliar testes do serviço de mensagens.
- [ ] Implementar refresh token e estratégia de revogação.
- [ ] Criar auditoria para ações administrativas.
- [ ] Implementar recuperação de senha.
- [ ] Adicionar paginação às conversas.

## Evolução funcional

- [ ] Chat em tempo real com WebSocket.
- [ ] Notificações de novas mensagens.
- [ ] Anexos em conversas com política de segurança.
- [ ] Fluxo de pedidos mais detalhado.
- [ ] Pagamento simulado com contrato explícito.

## Produção

O projeto não possui servidor. Quando existir um ambiente aprovado, será
necessário definir separadamente:

- domínio e HTTPS;
- gestão de segredos;
- backups dos dois bancos;
- observabilidade;
- estratégia de migrations;
- publicação de imagens (hoje manual, ver [Containers](/sysadmin/containers));
- deploy e rollback.

Nenhuma automação de produção deve ser adicionada antes dessas decisões.
