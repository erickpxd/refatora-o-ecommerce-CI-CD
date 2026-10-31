import { Test, TestingModule } from '@nestjs/testing';
import { OrdersModule } from './orders.module';

describe('OrdersModule', () => {
    it('should be defined', () => {
        expect(OrdersModule).toBeDefined();
    });

    it('should be a class', () => {
        expect(typeof OrdersModule).toBe('function');
    });

    it('should have a constructor', () => {
        expect(OrdersModule.prototype.constructor).toBeDefined();
    });
});
