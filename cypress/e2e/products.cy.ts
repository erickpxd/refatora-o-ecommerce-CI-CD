describe('Marketplace e catálogo', () => {
  it('carrega o catálogo real, pesquisa, filtra e pagina', () => {
    cy.visit('/products');
    cy.get('.product-card').should('have.length', 12);
    cy.contains('button', 'Próxima').click();
    cy.location('search').should('include', 'page=2');
    cy.contains('Página 2').should('be.visible');
    cy.get('#market-search').type('teclado{enter}');
    cy.contains('.product-name', 'Teclado').should('be.visible');
    cy.get('.product-card').should('have.length', 1);
    cy.contains('a', 'Limpar filtros').click();
    cy.contains('label', 'Categoria').find('select').select('FOOD');
    cy.get('.product-card').should('have.length', 6);
    cy.contains('label', 'Ordenar por').find('select').select('offers');
    cy.get('.product-card').should('have.length', 2);
    cy.get('.discount').should('have.length', 2);
  });

  it('abre o produto e aceita carrinho de visitante, com login ao finalizar', () => {
    cy.visit('/');
    cy.get('.product-card').filter(':has(.add-product:not(:disabled))').first().within(() => { cy.get('.product-media').click(); });
    cy.location('pathname').should('match', /^\/products\/\d+/);
    cy.get('.detail-image img').should('be.visible').and('have.prop', 'complete', true);
    cy.get('h1').should('not.be.empty');
    cy.contains('button', 'Adicionar ao carrinho').click();
    cy.get('.cart-badge').should('have.text', '1');
    cy.get('a[href="/cart"]').first().click();
    cy.contains('Seu carrinho').should('be.visible');
    cy.contains('button', 'Finalizar compra').click();
    cy.location('pathname').should('equal', '/login');
    cy.location('search').then(search => expect(new URLSearchParams(search).get('returnTo')).to.equal('/checkout'));
  });

  it('permite comprar e consultar o pedido pela API, no banco local', () => {
    const email = `pedido-${Date.now()}@qatu.example`;
    const password = 'Qatu-local-!2026';
    cy.request('POST', '/api/auth/signup', { email, password, username: 'Comprador de testes' });
    cy.visit('/products');
    cy.get('button.add-product:not(:disabled)').first().click();
    cy.get('.cart-badge').should('have.text', '1');
    cy.visit('/checkout');
    cy.login(email, password);
    cy.location('pathname').should('equal', '/checkout');
    cy.contains('button', 'Confirmar compra').click();
    cy.contains('Compra realizada').should('be.visible');
    cy.contains('a', 'Ver meus pedidos').click();
    cy.contains(/Pedido #\d+/).should('be.visible');
  });

  [320, 375, 425, 768, 1024, 1440, 1920].forEach(width => {
    it(`mantém navegação e páginas públicas sem overflow a ${width}px`, () => {
      cy.viewport(width, 900);
      cy.visit('/');
      cy.get('.product-card').should('have.length.greaterThan', 5);
      cy.window().then(win => expect(win.document.documentElement.scrollWidth, 'largura da página inicial').to.be.at.most(width));
      if (Cypress.env('captureMarket') && [375, 1440].includes(width)) cy.screenshot(`qatu-inicio-${width}`, { capture: 'viewport' });
      if (width < 768) {
        cy.get('button[aria-label="Abrir menu"]').click();
        cy.get('#market-navigation').should('be.visible');
      }
      cy.get('#market-navigation').contains('a', 'Categorias').click();
      cy.location('pathname').should('equal', '/products');
      cy.get('.catalog-page .product-card').should('have.length', 12);
      cy.window().then(win => expect(win.document.documentElement.scrollWidth, 'largura do catálogo').to.be.at.most(width));
      cy.get('.catalog-page .product-media').first().click();
      cy.location('pathname').should('match', /^\/products\/\d+$/);
      cy.get('.detail-image img').should('be.visible');
      cy.window().then(win => expect(win.document.documentElement.scrollWidth, 'largura do detalhe').to.be.at.most(width));
    });
  });
});
