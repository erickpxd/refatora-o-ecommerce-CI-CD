import { TestDatabase } from './helpers/test-database';

/**
 * Setup global para testes E2E.
 * Garante que o banco de dados está inicializado e limpo entre testes.
 */

// Inicializa o banco antes de todos os testes
beforeAll(async () => {
    await TestDatabase.initialize();
});

// Limpa o banco antes de cada teste para garantir isolamento
beforeEach(async () => {
    await TestDatabase.reset();
});

// Limpa recursos após todos os testes
afterAll(async () => {
    await TestDatabase.cleanup();
});