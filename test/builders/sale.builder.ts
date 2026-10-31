/**
 * Builder para criar dados de venda/compra de teste
 */
export interface SaleCreationDto {
    products: Array<{
        productId: number;
        quantity: number;
    }>;
}

export class SaleBuilder {
    private products: Array<{ productId: number; quantity: number }> = [];

    withProduct(productId: number, quantity: number = 1): this {
        this.products.push({ productId, quantity });
        return this;
    }

    withProducts(products: Array<{ productId: number; quantity: number }>): this {
        this.products = products;
        return this;
    }

    build(): SaleCreationDto {
        // Se nenhum produto foi adicionado, adiciona um padrão
        if (this.products.length === 0) {
            this.products.push({ productId: 1, quantity: 1 });
        }

        return {
            products: this.products,
        };
    }
}
