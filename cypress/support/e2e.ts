// Arquivo de suporte do Cypress
// Comandos personalizados podem ser adicionados aqui

// Importar comandos customizados
import './commands';

// Prevenir erros não capturados de falharem os testes
Cypress.on('uncaught:exception', () => {
    return false;
});
