// Comandos customizados do Cypress

// Comando para fazer login programaticamente
Cypress.Commands.add('login', (email: string, password: string) => {
    cy.get('[id="login-email"]').type(email);
    cy.get('[id="login-password"]').type(password);
    cy.get('button[type="submit"]').click();
});

// Comando para abrir o modal de autenticação
Cypress.Commands.add('openAuthModal', () => {
    cy.get('.auth-button, [data-testid="auth-button"], .btn-login').first().click();
});

// Declaração de tipos para TypeScript
declare global {
    namespace Cypress {
        interface Chainable {
            login(email: string, password: string): Chainable<void>;
            openAuthModal(): Chainable<void>;
        }
    }
}

export { };
