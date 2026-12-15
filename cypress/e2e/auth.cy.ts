const creds = () => ({ email: `comprador-${Date.now()}-${Cypress._.random(1000, 9999)}@qatu.example`, password: 'Local-Qatu-!2026' });

describe('Conta e rotas protegidas', () => {
  it('bloqueia requisições privadas antes do login e preserva a URL de retorno', () => {
    const account = creds();
    cy.request('POST', '/api/auth/signup', { ...account, username: 'Comprador local' });
    cy.intercept('GET', '/api/products/my').as('privateRequest');
    cy.visit('/seller/products?aba=rascunhos#itens');
    cy.location('pathname').should('equal', '/login');
    cy.location('search').then(search => {
      expect(new URLSearchParams(search).get('returnTo')).to.equal('/seller/products?aba=rascunhos#itens');
    });
    cy.get('@privateRequest.all').should('have.length', 0);
    cy.login(account.email, account.password);
    cy.location('pathname').should('equal', '/seller/products');
    cy.location('search').should('equal', '?aba=rascunhos');
    cy.location('hash').should('equal', '#itens');
    cy.contains('Acesso restrito').should('be.visible');
    cy.get('@privateRequest.all').should('have.length', 0);
  });

  it('permite cadastro, abre o perfil e protege a sessão de links externos', () => {
    const account = creds();
    cy.visit('/login?returnTo=%2F%2Fother.example');
    cy.contains('button', 'Criar conta').click();
    cy.get('#register-username').type('Cliente Cypress');
    cy.get('#register-email').type(account.email);
    cy.get('#register-password').should('have.attr', 'minlength', '6').type(account.password, { log: false });
    cy.contains('button', 'Criar minha conta').click();
    cy.location('pathname').should('equal', '/');
    cy.get('a[href="/profile"]').first().click();
    cy.contains('h1', 'Cliente Cypress').should('be.visible');
  });

  it('apresenta erro de credenciais sem sair da tela de login', () => {
    cy.visit('/login');
    cy.login(creds().email, 'invalida');
    cy.get('[role="alert"]').should('contain.text', 'E-mail ou senha incorretos');
    cy.location('pathname').should('equal', '/login');
  });

  it('trata sessão expirada antes de consultar o perfil ou os pedidos', () => {
    const encoded = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) - 10 }));
    cy.intercept('GET', '/api/users/me').as('profile');
    cy.intercept('GET', '/api/sales/my-purchases').as('orders');
    cy.visit('/orders?status=aberto', { onBeforeLoad(win) { win.localStorage.setItem('token', `e30.${encoded}.invalid`); } });
    cy.location('pathname').should('equal', '/login');
    cy.contains('Sua sessão expirou').should('be.visible');
    cy.get('@profile.all').should('have.length', 0);
    cy.get('@orders.all').should('have.length', 0);
  });

  it('limpa a sessão quando a próxima requisição privada retorna 401', () => {
    const account = creds();
    cy.request('POST', '/api/auth/signup', { ...account, username: 'Sessão revogada' });
    cy.intercept('GET', '/api/sales/my-purchases', { statusCode: 401 }).as('revoked');
    cy.visit('/orders');
    cy.login(account.email, account.password);
    cy.wait('@revoked');
    cy.location('pathname').should('equal', '/login');
    cy.contains('Sua sessão expirou').should('be.visible');
    cy.window().then(win => expect(win.localStorage.getItem('token')).to.equal(null));
  });
});
