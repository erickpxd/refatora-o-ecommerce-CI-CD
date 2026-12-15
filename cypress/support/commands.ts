Cypress.Commands.add('login', (email: string, password: string) => {
  cy.get('#login-email').type(email);
  cy.get('#login-password').type(password, { log: false });
  cy.contains('button', 'Entrar na conta').click();
});

declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
    }
  }
}

export {};
