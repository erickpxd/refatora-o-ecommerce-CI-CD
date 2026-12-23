import { defineConfig } from 'cypress';

export default defineConfig({
    e2e: {
        // URL base do frontend
        baseUrl: 'http://localhost:3001',

        // Pasta com os testes E2E
        specPattern: 'cypress/e2e/**/*.cy.{ts,tsx}',

        // Pasta de suporte
        supportFile: 'cypress/support/e2e.ts',

        // Configurações de viewport (tela)
        viewportWidth: 1280,
        viewportHeight: 720,

        // Timeout para comandos (10 segundos)
        defaultCommandTimeout: 10000,

        // Não abrir vídeo automaticamente
        video: false,

        // Screenshots apenas em falhas
        screenshotOnRunFailure: true,
    },
});
