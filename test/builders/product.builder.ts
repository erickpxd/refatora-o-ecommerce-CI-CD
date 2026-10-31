import { Category } from 'generated/prisma-test';
import { TEST_CONSTANTS } from '../config/test-constants';

/**
 * Dados para criação de produto
 */
export interface ProductCreationDto {
    name: string;
    description: string;
    price: number;
    amount: number;
    category: Category;
}

/**
 * Builder para construção fluente de objetos de produto.
 * Implementa o padrão Builder para facilitar criação de produtos de teste.
 * 
 * @example
 * ```typescript
 * const product = new ProductBuilder()
 *   .withName('Notebook Gamer')
 *   .withPrice(5000)
 *   .withCategory('ELECTRONICS')
 *   .build();
 * ```
 */
export class ProductBuilder {
    private product: ProductCreationDto = {
        name: TEST_CONSTANTS.PRODUCTS.SAMPLE.name,
        description: TEST_CONSTANTS.PRODUCTS.SAMPLE.description,
        price: TEST_CONSTANTS.PRODUCTS.SAMPLE.price,
        amount: TEST_CONSTANTS.PRODUCTS.SAMPLE.amount,
        category: TEST_CONSTANTS.PRODUCTS.SAMPLE.category,
    };

    /**
     * Define o nome do produto
     */
    withName(name: string): this {
        this.product.name = name;
        return this;
    }

    /**
     * Define a descrição do produto
     */
    withDescription(description: string): this {
        this.product.description = description;
        return this;
    }

    /**
     * Define o preço do produto
     */
    withPrice(price: number): this {
        this.product.price = price;
        return this;
    }

    /**
     * Define a quantidade em estoque
     */
    withAmount(amount: number): this {
        this.product.amount = amount;
        return this;
    }

    /**
     * Define a categoria do produto
     */
    withCategory(category: Category): this {
        this.product.category = category;
        return this;
    }

    /**
     * Cria um produto eletrônico com valores padrão
     */
    asElectronics(): this {
        this.product = {
            ...this.product,
            ...TEST_CONSTANTS.PRODUCTS.NOTEBOOK,
        };
        return this;
    }

    /**
     * Cria um produto de vestuário com valores padrão
     */
    asClothing(): this {
        this.product = {
            ...this.product,
            ...TEST_CONSTANTS.PRODUCTS.CLOTHING,
        };
        return this;
    }

    /**
     * Constrói e retorna o objeto de produto
     */
    build(): ProductCreationDto {
        return { ...this.product };
    }
}
