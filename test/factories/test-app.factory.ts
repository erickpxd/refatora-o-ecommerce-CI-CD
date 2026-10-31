import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/modules/prisma/prisma.service';
import { PrismaClient } from 'generated/prisma-test';
import { TestDatabase } from '../helpers/test-database';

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
        const testClient = await TestDatabase.getClient();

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
