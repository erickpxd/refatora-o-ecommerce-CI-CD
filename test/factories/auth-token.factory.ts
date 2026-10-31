import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestDatabase } from '../helpers/test-database';
import { TestUserFactory } from './test-user.factory';
import { TEST_CONSTANTS } from '../config/test-constants';

/**
 * Factory para geração e gerenciamento de tokens de autenticação em testes.
 * 
 * Responsabilidades:
 * - Fazer login e obter tokens
 * - Criar usuários com roles específicas e retornar tokens
 * - Simplificar autenticação em testes
 * 
 * @example
 * ```typescript
 * const sellerToken = await AuthTokenFactory.getSellerToken(app);
 * const customToken = await AuthTokenFactory.getToken(app, {
 *   email: 'user@test.com',
 *   password: 'senha123'
 * });
 * ```
 */
export class AuthTokenFactory {
    /**
     * Faz login com credenciais fornecidas e retorna o token JWT
     */
    static async getToken(
        app: INestApplication,
        credentials: { email: string; password: string }
    ): Promise<string> {
        const response = await request(app.getHttpServer())
            .post('/auth/signin')
            .send(credentials);

        if (response.status !== 200) {
            throw new Error(
                `Failed to get auth token: ${response.status} - ${JSON.stringify(response.body)}`
            );
        }

        return response.body.access_token;
    }

    /**
     * Cria um usuário seller e retorna seu token de autenticação
     */
    static async getSellerToken(
        app: INestApplication,
        overrides?: { email?: string; password?: string }
    ): Promise<string> {
        const prisma = await TestDatabase.getClient();

        const email = overrides?.email || TEST_CONSTANTS.USERS.SELLER.email;
        const password = overrides?.password || TEST_CONSTANTS.DEFAULT_PASSWORD;

        await TestUserFactory.createSeller(prisma, {
            email,
            password,
        });

        return this.getToken(app, { email, password });
    }

    /**
     * Cria um usuário buyer e retorna seu token de autenticação
     */
    static async getBuyerToken(
        app: INestApplication,
        overrides?: { email?: string; password?: string }
    ): Promise<string> {
        const prisma = await TestDatabase.getClient();

        const email = overrides?.email || TEST_CONSTANTS.USERS.BUYER.email;
        const password = overrides?.password || TEST_CONSTANTS.DEFAULT_PASSWORD;

        await TestUserFactory.createBuyer(prisma, {
            email,
            password,
        });

        return this.getToken(app, { email, password });
    }

    /**
     * Cria um usuário admin e retorna seu token de autenticação
     */
    static async getAdminToken(
        app: INestApplication,
        overrides?: { email?: string; password?: string }
    ): Promise<string> {
        const prisma = await TestDatabase.getClient();

        const email = overrides?.email || TEST_CONSTANTS.USERS.ADMIN.email;
        const password = overrides?.password || TEST_CONSTANTS.DEFAULT_PASSWORD;

        await TestUserFactory.createAdmin(prisma, {
            email,
            password,
        });

        return this.getToken(app, { email, password });
    }
}
