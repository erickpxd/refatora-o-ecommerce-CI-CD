describe('Área do vendedor', () => {
  it('envia e acompanha uma solicitação a partir de uma conta comum', () => {
    const email = `candidato-${Date.now()}@qatu.example`;
    const password = 'Qatu-local-!2026';
    cy.request('POST', '/api/auth/signup', { email, password, username: 'Candidato local' }).then(response => {
      cy.request({ url: '/api/products/my', headers: { Authorization: `Bearer ${response.body.access_token}` }, failOnStatusCode: false }).its('status').should('equal', 403);
    });
    cy.visit('/seller/request');
    cy.login(email, password);
    cy.get('#seller-reason').type('Quero publicar vasos de cerâmica e acessórios artesanais.');
    cy.contains('button', 'Enviar solicitação').click();
    cy.contains('Solicitação enviada').should('be.visible');
    cy.get('.status-pending').should('contain.text', 'Pendente');
  });

  it('permite publicar e editar um anúncio no banco local', function () {
    const email = Cypress.env('sellerEmail');
    const password = Cypress.env('sellerPassword');
    if (!email || !password) this.skip();
    const title = `Vaso Cypress ${Date.now()}`;
    cy.visit('/seller/products');
    cy.login(email, password);
    cy.contains('h1', 'Meus anúncios').should('be.visible');
    cy.contains('a', 'Novo produto').click();
    cy.contains('label', 'Nome do produto').find('input').type(title);
    cy.contains('label', 'Descrição').find('textarea').type('Vaso de cerâmica fosca, modelado para arranjos de mesa.');
    cy.contains('label', 'Preço').find('input').type('59.90');
    cy.contains('label', 'Endereço da imagem').find('input').type('/market/home-11.webp');
    cy.contains('button', 'Publicar produto').click();
    cy.contains('Produto anunciado com sucesso').should('be.visible');
    cy.get('#market-navigation').contains('a', 'Meus anúncios').click();
    cy.contains('.product-admin-card', title).contains('a', 'Editar').click();
    cy.contains('label', 'Nome do produto').find('input').should('have.value', title).type(' editado');
    cy.contains('button', 'Salvar alterações').click();
    cy.contains('Produto atualizado com sucesso').should('be.visible');
  });
});
