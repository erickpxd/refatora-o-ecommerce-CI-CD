import { CreateSaleDto, ProductPurchaseDto } from './createSale.dto';

describe('CreateSaleDto', () => {
    it('should be defined', () => {
        expect(CreateSaleDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new CreateSaleDto();
        dto.products = [
            { productId: 1, quantity: 2 },
            { productId: 2, quantity: 1 },
        ];

        expect(dto.products).toHaveLength(2);
        expect(dto.products[0].productId).toBe(1);
    });

    it('should have products property', () => {
        const dto = new CreateSaleDto();
        expect(dto).toHaveProperty('products');
    });
});

describe('ProductPurchaseDto', () => {
    it('should be defined', () => {
        expect(ProductPurchaseDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new ProductPurchaseDto();
        dto.productId = 1;
        dto.quantity = 5;

        expect(dto.productId).toBe(1);
        expect(dto.quantity).toBe(5);
    });
});
