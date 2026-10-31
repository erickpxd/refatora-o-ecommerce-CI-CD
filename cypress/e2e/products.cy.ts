/**
 * Testes E2E - Fluxo de Produtos
 * 
 * Testes que simulam um usuário navegando pelos produtos.
 */
describe('Produtos', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    describe('Página Inicial', () => {
        it('deve exibir a lista de produtos', () => {
            // Verificar se há cards de produto
            cy.get('.product-card').should('have.length.greaterThan', 0);
        });

        it('deve exibir informações do produto no card', () => {
            cy.get('.product-card').first().within(() => {
                // Verificar elementos do card
                cy.get('.product-name').should('be.visible');
                cy.get('.product-price').should('be.visible');
                cy.get('.product-category').should('be.visible');
            });
        });

        it('deve ter botão de adicionar ao carrinho', () => {
            cy.get('.product-card').first().within(() => {
                cy.contains('Adicionar ao carrinho').should('be.visible');
            });
        });
    });

    describe('Navegação para Detalhes', () => {
        it('deve navegar para página de detalhes ao clicar em "Ver item"', () => {
            cy.get('.product-card').first().within(() => {
                cy.contains('Ver item').click();
            });

            // Verificar se navegou para página de detalhes
            cy.url().should('include', '/products/');
        });
    });

    describe('Filtro por Categoria', () => {
        it('deve exibir categorias disponíveis', () => {
            // Verificar se há botões/links de categoria
            cy.get('.category-filter, .category-btn, [data-category]').should('exist');
        });

        it('deve filtrar produtos ao selecionar categoria', () => {
            // Pegar categoria existente e clicar
            cy.get('.category-filter, .category-btn, [data-category]').first().click();

            // Produtos filtrados devem aparecer
            cy.get('.product-card').should('exist');
        });
    });

    describe('Detalhes do Produto', () => {
        beforeEach(() => {
            // Navegar para um produto específico
            cy.get('.product-card').first().within(() => {
                cy.contains('Ver item').click();
            });
        });

        it('deve exibir informações completas do produto', () => {
            // Verificar elementos da página de detalhes
            cy.get('.product-name, h1').should('be.visible');
            cy.get('.product-price').should('be.visible');
            cy.get('.product-description').should('be.visible');
        });

        it('deve ter botão de adicionar ao carrinho na página de detalhes', () => {
            cy.contains('Adicionar ao carrinho').should('be.visible');
        });
    });

    describe('Carrinho', () => {
        it('deve adicionar produto ao carrinho', () => {
            // Clicar em adicionar ao carrinho
            cy.get('.product-card').first().within(() => {
                cy.contains('Adicionar ao carrinho').click();
            });

            // Verificar se o carrinho foi atualizado (badge ou contador)
            cy.get('.cart-count, .cart-badge, [data-cart-count]').should('exist');
        });

        it('deve navegar para página do carrinho', () => {
            // Primeiro adicionar um item
            cy.get('.product-card').first().within(() => {
                cy.contains('Adicionar ao carrinho').click();
            });

            // Clicar no ícone/link do carrinho
            cy.get('.cart-icon, [data-testid="cart"], a[href="/cart"]').first().click();

            // Verificar se está na página do carrinho
            cy.url().should('include', '/cart');
        });
    });
});
