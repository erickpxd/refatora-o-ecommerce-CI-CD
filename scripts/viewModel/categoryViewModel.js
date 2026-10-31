// Category ViewModel - MVVM Pattern
class CategoryViewModel {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.categories = [];
        this.selectedCategory = null;
        
        // Inicializar
        this.loadCategories();
        this.bindView();
    }

    // Carregar categorias do model
    loadCategories() {
        this.categories = this.model.getCategories();
        this.renderCategories();
    }

    // Renderizar categorias na view
    renderCategories() {
        this.view.renderCategories(this.categories);
    }

    // Vincular eventos da view
    bindView() {
        // Event listeners serão adicionados pela view
    }

    // Selecionar categoria
    selectCategory(categoryId) {
        this.selectedCategory = this.model.getCategoryById(categoryId);
        
        if (this.selectedCategory) {
            console.log('Categoria selecionada:', this.selectedCategory.name);
            // Notificar outros componentes sobre a mudança de categoria
            this.notifyCategoryChange(this.selectedCategory);
            return this.selectedCategory;
        }
        return null;
    }

    // Notificar mudança de categoria (para comunicação com ProductViewModel)
    notifyCategoryChange(category) {
        // Dispara evento customizado para outros componentes ouvirem
        const event = new CustomEvent('categorySelected', {
            detail: { category }
        });
        document.dispatchEvent(event);
    }

    // Obter categoria por ID
    getCategory(id) {
        return this.model.getCategoryById(id);
    }

    // Obter todas as categorias
    getAllCategories() {
        return this.categories;
    }

    // Obter best sellers
    getBestSellers() {
        return this.model.getBestSellers();
    }

    // Obter categoria selecionada
    getSelectedCategory() {
        return this.selectedCategory;
    }
}
