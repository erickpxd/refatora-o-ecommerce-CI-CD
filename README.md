# Qatu App

Aplicação web do marketplace Qatu, construída com Next.js, React e Tailwind CSS.

## Desenvolvimento

```bash
cp .env.example .env.local
npm ci
npm run dev
```

O app usa a porta `3001`. Por padrão, as chamadas passam pelo proxy do
`qatu-infra`: a API principal usa `/api` e mensagens usam `/api/messages`.

## Verificação

```bash
npm test
npm run build
```

Para executar toda a solução em containers, consulte o repositório
`qatu-infra`.
