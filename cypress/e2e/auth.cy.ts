/**
 * Testes E2E - Fluxo de Autenticação
 * 
 * Testes que simulam um usuário real usando o sistema de login/registro.
 */
describe('Autenticação', () => {
    beforeEach(() => {
        // Visitar a página inicial antes de cada teste
        cy.visit('/');
    });

    describe('Modal de Login', () => {
        it('deve abrir o modal quando clicar no botão de login', () => {
            // Clicar no botão de login/conta
            cy.contains('Login').click();

            // Verificar se o modal está visível
            cy.get('.auth-modal').should('be.visible');
            cy.contains('Entrar').should('be.visible');
        });

        it('deve alternar entre abas de login e registro', () => {
            cy.contains('Login').click();

            // Verificar aba de login ativa
            cy.get('.auth-tab.active').should('contain', 'Login');

            // Clicar na aba de registro
            cy.contains('Registrar').click();

            // Verificar aba de registro ativa
            cy.get('.auth-tab.active').should('contain', 'Registrar');
            cy.get('[id="register-username"]').should('be.visible');
        });

        it('deve fechar o modal ao clicar no X', () => {
            cy.contains('Login').click();
            cy.get('.auth-modal').should('be.visible');

            // Clicar no botão de fechar
            cy.get('.auth-modal-close').click();

            // Modal deve estar fechado
            cy.get('.auth-modal').should('not.exist');
        });
    });

    describe('Formulário de Login', () => {
        beforeEach(() => {
            cy.contains('Login').click();
        });

        it('deve exibir mensagem de erro com credenciais inválidas', () => {
            // Preencher formulário com dados inválidos
            cy.get('[id="login-email"]').type('email@invalido.com');
            cy.get('[id="login-password"]').type('senhaerrada');
            cy.get('button[type="submit"]').click();

            // Verificar mensagem de erro
            cy.get('.auth-error').should('be.visible');
        });

        it('deve validar campos obrigatórios', () => {
            // Tentar enviar sem preencher
            cy.get('button[type="submit"]').click();

            // Input de email deve ter validação HTML5
            cy.get('[id="login-email"]:invalid').should('exist');
        });
    });

    describe('Formulário de Registro', () => {
        beforeEach(() => {
            cy.contains('Login').click();
            cy.contains('Registrar').click();
        });

        it('deve exibir todos os campos necessários', () => {
            cy.get('[id="register-username"]').should('be.visible');
            cy.get('[id="register-email"]').should('be.visible');
            cy.get('[id="register-password"]').should('be.visible');
        });

        it('deve validar tamanho mínimo da senha', () => {
            cy.get('[id="register-username"]').type('usuario');
            cy.get('[id="register-email"]').type('email@teste.com');
            cy.get('[id="register-password"]').type('12345'); // menos de 6 caracteres
            cy.get('button[type="submit"]').click();

            // Input deve estar inválido por minLength
            cy.get('[id="register-password"]:invalid').should('exist');
        });
    });
});
