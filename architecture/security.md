# Segurança

[Arquitetura](/architecture) · [Início](/home)

## Páginas desta seção

1. **[Security Architecture — Design de Segurança](/architecture/security/design)**
   — entrega do Tópico 5 com Hardening, Zero Trust e Microssegmentação.

Esta página registra o estado atual do código. A página de design descreve os
controles planejados antes de uma futura implementação em nuvem.

## Controles existentes

- senhas armazenadas com Argon2;
- JWT para autenticação;
- guard global de autenticação na API;
- autorização baseada em papéis;
- verificação de propriedade para alterações de produto;
- DTOs com validação e remoção de campos não permitidos;
- remetente de mensagem derivado do token;
- bancos não expostos ao navegador;
- containers de aplicação executados como usuário não root;
- arquivos `.env` reais ignorados pelo Git.

## Uso do JWT

O Qatu API emite tokens com `sub`, e-mail, nome de usuário e papel. O serviço de
mensagens valida a assinatura com o mesmo `JWT_SECRET`.

Regras obrigatórias:

1. usar um segredo longo e aleatório fora do repositório;
2. manter o mesmo valor na API e em mensagens;
3. nunca usar o valor de exemplo em ambiente compartilhado;
4. não registrar tokens em logs;
5. trocar o segredo se houver suspeita de exposição.

## Segredos

Não devem ser versionados:

- `.env` e variações locais;
- senhas de banco;
- tokens de acesso;
- chaves SSH;
- cookies e JWTs;
- arquivos de configuração com credenciais.

Arquivos `.env.example` devem conter somente nomes de variáveis e valores
seguros para desenvolvimento local.

## Limitações conhecidas

- não há refresh token nem revogação centralizada;
- não há rate limiting;
- não há proteção específica contra brute force;
- HTTPS não é configurado no ambiente local;
- o serviço de mensagens não confirma se o destinatário existe;
- não há auditoria persistente de ações administrativas;
- a política de CORS depende da configuração correta de ambiente.

Esses pontos devem ser tratados antes de qualquer exposição pública. Consulte
[Limitações e roadmap](/overview/roadmap).
