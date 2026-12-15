import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/modules/prisma/prisma.service';
import { PrismaClient } from '@prisma/client';
import { TestDatabase } from '../helpers/test-database';

// SQLite represents auto-incremented IDs as integers. The app uses BigInt IDs in PostgreSQL.
function toSqliteInput(value: unknown): unknown {
    if (typeof value === 'bigint') {
        const id = Number(value);
        if (!Number.isSafeInteger(id)) throw new RangeError('Fixture ID is outside the SQLite test range');
        return id;
    }
    if (Array.isArray(value)) return value.map(toSqliteInput);
    if (value && Object.getPrototypeOf(value) === Object.prototype) {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toSqliteInput(item)]));
    }
    return value;
}

/**
 * Factory para criação de aplicações NestJS para testes E2E.
 * 
 * Responsabilidades:
 * - Criar instância de app configurada para testes
 * - Fazer override do Prisma para usar banco de teste
 * - Garantir configuração consistente
 * 
 * @example
 * ```typescript
 * const app = await TestAppFactory.create();
 * // usar app...
 * await app.close();
 * ```
 */
export class TestAppFactory {
    /**
     * Cria uma aplicação NestJS configurada para testes E2E.
     * Faz override do PrismaService e PrismaClient para usar banco de teste SQLite.
     * 
     * @returns Promise com a aplicação inicializada
     */
    static async create(): Promise<INestApplication> {
        const testClient = (await TestDatabase.getClient()).$extends({
            query: {
                $allModels: {
                    $allOperations({ args, query }) {
                        return query(toSqliteInput(args) as typeof args);
                    },
                },
            },
        });

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(PrismaService)
            .useValue(testClient)
            .overrideProvider(PrismaClient)
            .useValue(testClient)
            .compile();

        const app = moduleFixture.createNestApplication();
        await app.init();

        return app;
    }
}
