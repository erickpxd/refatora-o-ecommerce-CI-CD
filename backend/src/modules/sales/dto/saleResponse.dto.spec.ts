import { SaleResponseDto, ProductInSaleDto } from './saleResponse.dto';

describe('SaleResponseDto', () => {
    it('should be defined', () => {
        expect(SaleResponseDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new SaleResponseDto();
        dto.id = '1';
        dto.buyerId = '2';
        dto.buyerName = 'buyer';
        dto.sellerId = '3';
        dto.sellerName = 'seller';
        dto.status = 'APPROVED' as any;
        dto.avaliation = 5;
        dto.products = [];

        expect(dto.id).toBe('1');
        expect(dto.status).toBe('APPROVED');
        expect(dto.avaliation).toBe(5);
    });

    it('should have all required properties', () => {
        const dto = new SaleResponseDto();
        expect(dto).toHaveProperty('id');
        expect(dto).toHaveProperty('buyerId');
        expect(dto).toHaveProperty('sellerId');
        expect(dto).toHaveProperty('status');
        expect(dto).toHaveProperty('products');
    });
});

describe('ProductInSaleDto', () => {
    it('should be defined', () => {
        expect(ProductInSaleDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new ProductInSaleDto();
        dto.productId = '1';
        dto.productName = 'Test Product';
        dto.quantity = 2;
        dto.productPrice = 50;

        expect(dto.productId).toBe('1');
        expect(dto.quantity).toBe(2);
    });
});
