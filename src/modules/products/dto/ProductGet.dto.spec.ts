import { validate } from 'class-validator';
import { ProductGetDto } from './ProductGet.dto';

describe('ProductGetDto', () => {
    it('should be defined', () => {
        expect(ProductGetDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new ProductGetDto();
        dto.id = '1';
        dto.name = 'Test Product';
        dto.description = 'Test Description';
        dto.price = 99.99;
        dto.amount = 10;

        expect(dto.id).toBe('1');
        expect(dto.name).toBe('Test Product');
        expect(dto.price).toBe(99.99);
    });

    it('should be a class', () => {
        expect(typeof ProductGetDto).toBe('function');
    });
});
