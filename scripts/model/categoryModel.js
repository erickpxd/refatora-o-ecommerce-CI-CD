// Category Model
class CategoryModel {
    constructor() {
        this.categories = [
            {
                id: 1,
                name: "Electronics",
                image: "Assets/produto 1.png",
                icon: "fas fa-headphones"
            },
            {
                id: 2,
                name: "Fashion",
                image: "Assets/produto 2.png",
                icon: "fas fa-tshirt"
            },
            {
                id: 3,
                name: "Luxury",
                image: "Assets/produto 3.png",
                icon: "fas fa-gem"
            },
            {
                id: 4,
                name: "Home Decor",
                image: "Assets/produto 4.png",
                icon: "fas fa-home"
            },
            {
                id: 5,
                name: "Health & Beauty",
                image: "Assets/produto 5.png",
                icon: "fas fa-spa"
            },
            {
                id: 6,
                name: "Groceries",
                image: "Assets/produto 6.png",
                icon: "fas fa-shopping-basket"
            },
            {
                id: 7,
                name: "Sneakers",
                image: "Assets/produto 7.png",
                icon: "fas fa-shoe-prints"
            }
        ];

        this.bestSellers = [
            { id: 1, image: "Assets/produto 1.png", badge: "Best Seller" },
            { id: 2, image: "Assets/produto 2.png", badge: "Best Seller" },
            { id: 3, image: "Assets/produto 3.png", badge: "Best Seller" },
            { id: 4, image: "Assets/produto 4.png", badge: "Best Seller" }
        ];
    }

    getCategories() {
        return this.categories;
    }

    getCategoryById(id) {
        return this.categories.find(category => category.id === id);
    }

    getBestSellers() {
        return this.bestSellers;
    }
}
