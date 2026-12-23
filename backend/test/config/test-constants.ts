/**
 * Constantes globais para testes.
 * Centralize valores reutilizáveis para evitar "magic numbers" e "magic strings".
 */

export const TEST_CONSTANTS = {
    /**
     * Senha padrão para usuários de teste
     */
    DEFAULT_PASSWORD: 'Test@1234',

    /**
     * Timeout padrão para testes (ms)
     */
    TEST_TIMEOUT: 10000,

    /**
     * Dados de usuários pré-definidos para testes
     */
    USERS: {
        ADMIN: {
            username: 'admin-test',
            email: 'admin@test.com',
        },
        SELLER: {
            username: 'seller-test',
            email: 'seller@test.com',
        },
        BUYER: {
            username: 'buyer-test',
            email: 'buyer@test.com',
        },
    },

    /**
     * Dados de produtos pré-definidos para testes
     */
    PRODUCTS: {
        SAMPLE: {
            name: 'Produto Teste',
            description: 'Descrição do produto teste',
            price: 99.99,
            amount: 10,
            category: 'ELECTRONICS' as const,
        },
        NOTEBOOK: {
            name: 'Notebook Gamer',
            description: 'Notebook de alta performance',
            price: 5000.0,
            amount: 5,
            category: 'ELECTRONICS' as const,
        },
        CLOTHING: {
            name: 'Camiseta',
            description: 'Camiseta de algodão',
            price: 50.0,
            amount: 20,
            category: 'CLOTHING' as const,
        },
    },

    /**
     * Status HTTP comuns
     */
    HTTP_STATUS: {
        OK: 200,
        CREATED: 201,
        BAD_REQUEST: 400,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        NOT_FOUND: 404,
        CONFLICT: 409,
        INTERNAL_SERVER_ERROR: 500,
    },
} as const;
