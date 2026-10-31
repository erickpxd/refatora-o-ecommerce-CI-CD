// Product ViewModel - MVVM Pattern
class ProductViewModel {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.currentIndex = 0;
        this.products = [];
        this.bestSellers = [];
        
        // Inicializar
        this.loadProducts();
        this.loadBestSellers();
        this.bindView();
    }

    // Carregar produtos do model
    loadProducts() {
        this.products = this.model.getProducts();
        this.renderProducts();
    }

    // Carregar best sellers do model
    loadBestSellers() {
        this.bestSellers = this.model.getBestSellers();
        this.renderBestSellers();
    }

    // Renderizar produtos na view
    renderProducts() {
        this.view.renderProducts(this.products);
    }

    // Renderizar best sellers na view
    renderBestSellers() {
        this.view.renderBestSellers(this.bestSellers);
    }

    // Vincular eventos da view
    bindView() {
        this.setupNavigation();
        this.setupProductClick();
    }

    // Configurar navegação de produtos
    setupNavigation() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.navigateProducts('prev'));
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.navigateProducts('next'));
        }
    }

    // Navegar entre produtos
    navigateProducts(direction) {
        if (direction === 'next') {
            this.currentIndex = (this.currentIndex + 1) % this.products.length;
        } else {
            this.currentIndex = (this.currentIndex - 1 + this.products.length) % this.products.length;
        }
        this.renderProducts();
    }

    // Configurar clicks nos produtos
    setupProductClick() {
        // Event listeners são adicionados pela view
    }

    // Adicionar produto ao carrinho
    addToCart(productId) {
        const product = this.model.getProductById(productId);
        if (product) {
            console.log('Produto adicionado ao carrinho:', product);
            // Aqui você pode adicionar lógica para atualizar o carrinho
            this.updateCartBadge();
            return product;
        }
        return null;
    }

    // Atualizar badge do carrinho
    updateCartBadge() {
        const cartBadge = document.querySelector('.cart-badge');
        if (cartBadge) {
            // Simular incremento do carrinho
            const currentCount = parseInt(cartBadge.textContent) || 0;
            cartBadge.textContent = currentCount + 1;
        }
    }

    // Buscar produtos
    searchProducts(query) {
        if (!query) {
            this.loadProducts();
            return;
        }

        const filtered = this.products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.category.toLowerCase().includes(query.toLowerCase())
        );
        
        this.view.renderProducts(filtered);
    }

    // Filtrar por categoria
    filterByCategory(categoryId) {
        const category = this.model.getCategoryById(categoryId);
        if (!category) {
            this.loadProducts();
            return;
        }

        const filtered = this.products.filter(product => 
            product.category.toLowerCase() === category.name.toLowerCase()
        );
        
        this.view.renderProducts(filtered);
    }

    // Obter produto por ID
    getProduct(id) {
        return this.model.getProductById(id);
    }

    // Obter todos os produtos
    getAllProducts() {
        return this.products;
    }
}
