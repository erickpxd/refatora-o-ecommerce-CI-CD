// Product Model
class ProductModel {
    constructor() {
        this.products = [
            {
                id: 1,
                category: "Oil",
                name: "Mëra Rosehip Toner",
                price: "$79.00",
                description: "Whether organic, natural, or allergy-conscious, every serum, moisturizer, or treatment is clinically effective for every skin type.",
                image: "Assets/produto 1.png"
            },
            {
                id: 2,
                category: "Serum",
                name: "Fresh i Serum",
                price: "From $19.00",
                description: "Whether organic, natural, or allergy-conscious, every serum, moisturizer, or treatment is clinically effective for every skin type.",
                image: "Assets/produto 2.png"
            },
            {
                id: 3,
                category: "Oil",
                name: "Light work rosehip toner",
                price: "$79.00",
                description: "Whether organic, natural, or allergy-conscious, every serum, moisturizer, or treatment is clinically effective for every skin type.",
                image: "Assets/produto 3.png"
            },
            {
                id: 4,
                category: "Serum",
                name: "Fresh i serum",
                price: "From $19.00",
                description: "Whether organic, natural, or allergy-conscious, every serum, moisturizer, or treatment is clinically effective for every skin type.",
                image: "Assets/produto 4.png"
            },
            {
                id: 5,
                category: "Moisturizer",
                name: "Hydrating cream",
                price: "$45.00",
                description: "Deeply hydrating cream that nourishes and revitalizes your skin, suitable for all skin types.",
                image: "Assets/produto 5.png"
            },
            {
                id: 6,
                category: "Cleanser",
                name: "Gentle face wash",
                price: "$25.00",
                description: "A gentle cleanser that removes impurities without stripping your skin's natural moisture barrier.",
                image: "Assets/produto 6.png"
            },
            {
                id: 7,
                category: "Treatment",
                name: "Vitamin C serum",
                price: "$55.00",
                description: "Brightening serum with vitamin C to reduce dark spots and improve skin tone and texture.",
                image: "Assets/produto 7.png"
            },
            {
                id: 8,
                category: "Mask",
                name: "Detox clay mask",
                price: "$35.00",
                description: "Deep cleansing clay mask that removes toxins and leaves your skin feeling refreshed and renewed.",
                image: "Assets/produto 8.png"
            }
        ];
    }

    getProducts() {
        return this.products;
    }

    getProductById(id) {
        return this.products.find(product => product.id === id);
    }

    addProduct(product) {
        product.id = this.products.length + 1;
        this.products.push(product);
        return product;
    }

    updateProduct(id, updatedProduct) {
        const index = this.products.findIndex(p => p.id === id);
        if (index !== -1) {
            this.products[index] = { ...this.products[index], ...updatedProduct };
            return this.products[index];
        }
        return null;
    }

    deleteProduct(id) {
        const index = this.products.findIndex(p => p.id === id);
        if (index !== -1) {
            return this.products.splice(index, 1)[0];
        }
        return null;
    }
}
