import { validate } from 'class-validator';
import { ProductCreationDto } from './productCreation.dto';
import { Category } from '@prisma/client';

describe('ProductCreationDto', () => {
    it('should be defined', () => {
        expect(ProductCreationDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new ProductCreationDto();
        dto.name = 'Test Product';
        dto.description = 'Test Description';
        dto.price = 99.99;
        dto.amount = 10;
        dto.imageUrl = 'https://example.com/image.jpg';
        dto.category = Category.ELECTRONICS;
        dto.avaliation = 4;

        expect(dto.name).toBe('Test Product');
        expect(dto.price).toBe(99.99);
        expect(dto.category).toBe(Category.ELECTRONICS);
    });

    it('should have all required properties', () => {
        const dto = new ProductCreationDto();
        expect(dto).toHaveProperty('name');
        expect(dto).toHaveProperty('description');
        expect(dto).toHaveProperty('price');
        expect(dto).toHaveProperty('amount');
        expect(dto).toHaveProperty('imageUrl');
        expect(dto).toHaveProperty('category');
        expect(dto).toHaveProperty('avaliation');
    });
});
