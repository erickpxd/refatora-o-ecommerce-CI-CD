import { PrismaClient, Role } from 'generated/prisma-test';
import * as argon2 from 'argon2';
import { TEST_CONSTANTS } from '../config/test-constants';

interface CreateUserData {
    username: string;
    email: string;
    password: string;
    role?: Role;
}

/**
 * Factory para criação de usuários de teste.
 * 
 * Responsabilidades:
 * - Criar usuários com diferentes roles
 * - Hash de senhas automaticamente
 * - Usar dados padrão quando não especificado
 * 
 * @example
 * ```typescript
 * const seller = await TestUserFactory.createSeller(prisma);
 * const admin = await TestUserFactory.createAdmin(prisma, { 
 *   email: 'custom@admin.com' 
 * });
 * ```
 */
export class TestUserFactory {
    /**
     * Cria um usuário genérico com role especificada
     */
    static async createUser(
        prisma: PrismaClient,
        data: CreateUserData
    ) {
        const hashedPassword = await argon2.hash(
            data.password || TEST_CONSTANTS.DEFAULT_PASSWORD
        );

        return prisma.user.create({
            data: {
                username: data.username,
                email: data.email,
                password: hashedPassword,
                role: data.role || Role.user,
            },
        });
    }

    /**
     * Cria um usuário vendedor (seller) para testes de produtos
     */
    static async createSeller(
        prisma: PrismaClient,
        overrides?: Partial<CreateUserData>
    ) {
        return this.createUser(prisma, {
            username: TEST_CONSTANTS.USERS.SELLER.username,
            email: TEST_CONSTANTS.USERS.SELLER.email,
            password: TEST_CONSTANTS.DEFAULT_PASSWORD,
            role: Role.seller,
            ...overrides,
        });
    }

    /**
     * Cria um usuário comprador (user role) para testes
     */
    static async createBuyer(
        prisma: PrismaClient,
        overrides?: Partial<CreateUserData>
    ) {
        return this.createUser(prisma, {
            username: TEST_CONSTANTS.USERS.BUYER.username,
            email: TEST_CONSTANTS.USERS.BUYER.email,
            password: TEST_CONSTANTS.DEFAULT_PASSWORD,
            role: Role.user,
            ...overrides,
        });
    }

    /**
     * Cria um usuário admin para testes
     */
    static async createAdmin(
        prisma: PrismaClient,
        overrides?: Partial<CreateUserData>
    ) {
        return this.createUser(prisma, {
            username: TEST_CONSTANTS.USERS.ADMIN.username,
            email: TEST_CONSTANTS.USERS.ADMIN.email,
            password: TEST_CONSTANTS.DEFAULT_PASSWORD,
            role: Role.admin,
            ...overrides,
        });
    }
}
