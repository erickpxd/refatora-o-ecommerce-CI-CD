// Category View
class CategoryView {
    constructor(viewModel) {
        this.viewModel = viewModel;
        this.categoriesContainer = document.getElementById('categoriesContainer');
    }

    renderCategories(categories) {
        if (!this.categoriesContainer) return;
        
        this.categoriesContainer.innerHTML = '';
        
        categories.forEach(category => {
            const categoryCard = this.createCategoryCard(category);
            this.categoriesContainer.appendChild(categoryCard);
        });
    }

    createCategoryCard(category) {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-icon">
                <img src="${category.image}" alt="${category.name}" onerror="this.innerHTML='<i class=\\'${category.icon}\\'></i>'">
            </div>
            <div class="category-name">${category.name}</div>
        `;
        
        card.addEventListener('click', () => {
            this.viewModel.selectCategory(category.id);
        });
        
        return card;
    }

    clear() {
        if (this.categoriesContainer) {
            this.categoriesContainer.innerHTML = '';
        }
    }
}
