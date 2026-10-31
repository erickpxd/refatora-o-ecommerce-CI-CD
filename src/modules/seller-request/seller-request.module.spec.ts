import { Test, TestingModule } from '@nestjs/testing';
import { SellerRequestModule } from './seller-request.module';

describe('SellerRequestModule', () => {
    it('should be defined', () => {
        expect(SellerRequestModule).toBeDefined();
    });

    it('should be a class', () => {
        expect(typeof SellerRequestModule).toBe('function');
    });

    it('should have a constructor', () => {
        expect(SellerRequestModule.prototype.constructor).toBeDefined();
    });
});
