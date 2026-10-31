# Testes E2E (End-to-End)

Este diretório contém os testes de integração do backend usando um banco de dados SQLite isolado.

## 🎯 Objetivo

Os testes E2E validam o funcionamento completo da aplicação, incluindo:
- Integração com banco de dados
- Autenticação e autorização
- Endpoints HTTP completos
- Regras de negócio

## 🗄️ Banco de Dados de Teste

Os testes utilizam **SQLite** como banco de dados isolado:
- ✅ Não requer instalação adicional
- ✅ Rápido e leve
- ✅ Isolado (não afeta prod/dev)
- ✅ Fácil para toda a equipe
- ✅ Thread-safe com sistema de locks

### Como funciona

1. **Mesmo schema**: Usa o `prisma/schema.test.prisma` adaptado para SQLite
2. **SQLite em runtime**: O `TestDatabase` cria um `PrismaClient` apontando para SQLite (`file:./test.db`)
3. **DB Push**: Usa `prisma db push` para criar as tabelas no SQLite sem migrations
4. **Banco temporário**: Criado em `test.db` e deletado após os testes
5. **Reset automático**: Limpa dados entre cada teste garantindo isolamento
6. **Thread-safety**: Sistema de locks previne conflitos durante reset

## 🚀 Como Executar

### Executar todos os testes E2E

```bash
npm run test:e2e
```

### Executar um teste específico

```bash
npm run test:e2e -- auth.e2e-spec.ts
```

## 📁 Estrutura

```
test/
├── helpers/
│   ├── test-database.ts         # Gerenciador thread-safe do banco de teste
│   ├── test-app-factory.ts      # Factory para criar apps de teste
│   └── test-user-factory.ts     # Factory para criar usuários de teste
├── setup-e2e.ts                 # Setup global (beforeAll/beforeEach/afterAll)
├── jest-e2e.json                # Configuração do Jest para E2E
├── auth.e2e-spec.ts             # Testes de autenticação
├── products.e2e-spec.ts         # Testes de produtos
├── users.e2e-spec.ts            # Testes de usuários
└── README.md                    # Este arquivo
```

## ✍️ Escrever Novos Testes

### Estrutura básica

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { TestDatabase } from './helpers/test-database';
import { PrismaService } from '../src/modules/prisma/prisma.service';
import { PrismaClient } from '@prisma/client';

describe('Feature (E2E)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const testClient = await TestDatabase.getClient();
    
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(testClient)
      .overrideProvider(PrismaClient)
      .useValue(testClient)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('deve fazer algo', async () => {
    const response = await request(app.getHttpServer())
      .get('/endpoint')
      .expect(200);

    expect(response.body).toHaveProperty('campo');
  });
});
```

### Criar usuários com roles específicas

```typescript
import { TestUserFactory } from './helpers/test-user-factory';
import { Role } from '../../generated/prisma-test';
import { TestDatabase } from './helpers/test-database';

const prisma = await TestDatabase.getClient();

// Criar usuário vendedor
const seller = await TestUserFactory.createSeller(prisma, {
  username: 'seller',
  email: 'seller@test.com',
  password: 'password123',
});

// Criar usuário admin
const admin = await TestUserFactory.createAdmin(prisma, {
  username: 'admin',
  email: 'admin@test.com',
  password: 'password123',
});
```

## 🔧 Arquitetura e Thread-Safety

### Sistema de Locks

O `TestDatabase` implementa um sistema de locks para garantir thread-safety:

1. **Lock de Inicialização**: Garante que apenas uma inicialização ocorra por vez
2. **Lock de Reset**: Garante que resets sejam serializados para evitar conflitos
3. **Reconexão Automática**: Em caso de erro, tenta reconectar automaticamente

### Isolamento de Testes

- Cada teste começa com banco limpo (reset antes de cada teste)
- Dados não são compartilhados entre testes
- Testes podem rodar em sequência sem conflitos

## 🔧 Troubleshooting

### Erro: "Cannot connect to database"

Execute a criação do banco de teste manualmente:

```bash
DATABASE_URL="file:./test.db" npx prisma db push --schema=prisma/schema.test.prisma --skip-generate --accept-data-loss
```

### Testes falhando com erro de schema

Certifique-se que o Prisma Client principal está gerado:

```bash
npx prisma generate
```

### Banco não está sendo limpo entre testes

Verifique se `setup-e2e.ts` está sendo carregado corretamente no `jest-e2e.json`.

### Erro: "attempt to write a readonly database"

Isso pode ocorrer se múltiplos processos tentarem acessar o banco simultaneamente. O sistema de locks deve resolver isso. Se persistir, certifique-se que não há múltiplas instâncias do Jest rodando.

## 📚 Referências

- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Supertest](https://github.com/visionmedia/supertest)
- [Prisma Testing](https://www.prisma.io/docs/guides/testing)
