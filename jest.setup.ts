// Jest Setup - Configurações globais para testes
import '@testing-library/jest-dom';

// Mock do fetch global para testes de services
global.fetch = jest.fn();

// Silenciar avisos do React sobre act() e erros de API em testes
const originalError = console.error;
console.error = (...args: any[]) => {
    if (typeof args[0] === 'string') {
        // Ignora warnings de act()
        if (
            args[0].includes('Warning: An update to') &&
            args[0].includes('inside a test was not wrapped in act')
        ) {
            return;
        }
        // Ignora erros de API mockados em testes
        if (args[0].includes('Erro ao carregar produtos da API')) {
            return;
        }
    }
    originalError.call(console, ...args);
};

// Limpar mocks após cada teste
afterEach(() => {
    jest.clearAllMocks();
});
