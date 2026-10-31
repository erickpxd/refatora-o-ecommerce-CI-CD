// App Initialization - MVVM Architecture
class App {
    constructor() {
        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        // Initialize Models
        const productModel = new ProductModel();
        const categoryModel = new CategoryModel();

        // Initialize Views
        const productView = new ProductView();
        const categoryView = new CategoryView();

        // Initialize ViewModels (MVVM Pattern)
        const productViewModel = new ProductViewModel(productModel, productView);
        const categoryViewModel = new CategoryViewModel(categoryModel, categoryView);

        // Store references
        this.productViewModel = productViewModel;
        this.categoryViewModel = categoryViewModel;

        // Setup additional features
        this.setupSearch();
        this.setupCarouselIndicators();
        this.setupCategoryFilter();
        
        console.log('App initialized successfully with MVVM architecture');
    }
    
    setupCategoryFilter() {
        // Listen for category selection events
        document.addEventListener('categorySelected', (event) => {
            const category = event.detail.category;
            // Filtrar produtos quando uma categoria é selecionada
            this.productViewModel.filterByCategory(category.id);
        });
    }

    setupSearch() {
        const searchInput = document.querySelector('.search-bar input');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch(e.target.value);
                }
            });
        }
    }

    performSearch(query) {
        console.log('Searching for:', query);
        this.productViewModel.searchProducts(query);
    }

    setupCarouselIndicators() {
        const indicators = document.querySelectorAll('.indicator');
        let currentIndicator = 0;

        indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                // Remove active class from all indicators
                indicators.forEach(ind => ind.classList.remove('active'));
                // Add active class to clicked indicator
                indicator.classList.add('active');
                currentIndicator = index;
                console.log('Carousel moved to slide:', index);
                // Implement carousel logic here
            });
        });

        // Auto-rotate carousel (optional)
        setInterval(() => {
            indicators.forEach(ind => ind.classList.remove('active'));
            currentIndicator = (currentIndicator + 1) % indicators.length;
            indicators[currentIndicator].classList.add('active');
        }, 5000);
    }
}

// Initialize the app
const app = new App();
