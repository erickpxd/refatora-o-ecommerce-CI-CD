// Product View
class ProductView {
    constructor(viewModel) {
        this.viewModel = viewModel;
        this.productsContainer = document.getElementById('productsContainer');
        this.bestsellersContainer = document.getElementById('bestsellersContainer');
    }

    renderProducts(products) {
        if (!this.productsContainer) return;
        
        this.productsContainer.innerHTML = '';
        
        products.forEach(product => {
            const productCard = this.createProductCard(product);
            this.productsContainer.appendChild(productCard);
        });
    }

    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='Assets/produto 1.png'">
            </div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">${product.price}</div>
                <button class="btn-product" data-product-id="${product.id}">
                    Shop This Product
                </button>
            </div>
        `;
        
        // Adicionar listener para o botão
        const button = card.querySelector('.btn-product');
        button.addEventListener('click', () => {
            this.viewModel.addToCart(product.id);
        });
        
        return card;
    }

    renderBestSellers(bestSellers) {
        if (!this.bestsellersContainer) return;
        
        this.bestsellersContainer.innerHTML = '';
        
        bestSellers.forEach(item => {
            const card = document.createElement('div');
            card.className = 'bestseller-card';
            card.innerHTML = `
                <span class="bestseller-badge">${item.badge}</span>
                <img src="${item.image}" alt="Best Seller ${item.id}" onerror="this.src='Assets/produto 1.png'">
            `;
            this.bestsellersContainer.appendChild(card);
        });
    }

    clear() {
        if (this.productsContainer) {
            this.productsContainer.innerHTML = '';
        }
        if (this.bestsellersContainer) {
            this.bestsellersContainer.innerHTML = '';
        }
    }
}


