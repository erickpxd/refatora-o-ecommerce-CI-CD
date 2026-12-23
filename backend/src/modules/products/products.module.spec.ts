import { Test, TestingModule } from '@nestjs/testing';
import { ProductsModule } from './products.module';

describe('ProductsModule', () => {
    it('should be defined', () => {
        expect(ProductsModule).toBeDefined();
    });

    it('should be a class', () => {
        expect(typeof ProductsModule).toBe('function');
    });

    it('should have a constructor', () => {
        expect(ProductsModule.prototype.constructor).toBeDefined();
    });
});
