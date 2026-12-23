# Qatu App

Aplicação web do marketplace Qatu, construída com Next.js, React e Tailwind CSS.

## Desenvolvimento

```bash
cp .env.example .env.local
npm ci
npm run dev
```

O app usa a porta `3001`. Ao executá-lo diretamente, aponte `QATU_INTERNAL_API_URL` para o endereço local do Qatu API. No Compose, o proxy da infraestrutura encaminha `/api` e `/api/messages`. Para carregar o catálogo, execute o seed de demonstração no Qatu API.

## Verificação

```bash
npm test
npm run build
```

Para executar toda a solução em containers, consulte o [guia de infraestrutura](../infrastructure/README.md).
