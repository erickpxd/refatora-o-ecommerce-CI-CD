const nextJest = require('next/jest');

const createJestConfig = nextJest({
    // Aponta para o diretório Next.js
    dir: './',
});

/** @type {import('jest').Config} */
const customJestConfig = {
    // Arquivos de setup executados antes de cada teste
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],

    // Ambiente de teste (DOM para componentes React)
    testEnvironment: 'jest-environment-jsdom',

    // Onde procurar os testes
    testMatch: [
        '<rootDir>/__tests__/**/*.test.{ts,tsx}',
        '<rootDir>/__tests__/**/*.spec.{ts,tsx}',
    ],

    // Mapeamento de módulos para @/ alias
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
    },

    // Pastas a ignorar
    testPathIgnorePatterns: [
        '<rootDir>/node_modules/',
        '<rootDir>/.next/',
        '<rootDir>/cypress/',
    ],

    modulePathIgnorePatterns: ['<rootDir>/.next/'],

    // Cobertura de código
    collectCoverageFrom: [
        'services/**/*.{ts,tsx}',
        'viewModels/**/*.{ts,tsx}',
        'views/**/*.{ts,tsx}',
        '!**/*.d.ts',
    ],
};

module.exports = createJestConfig(customJestConfig);
