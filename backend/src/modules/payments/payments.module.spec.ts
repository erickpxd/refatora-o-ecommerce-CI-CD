import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsModule } from './payments.module';

describe('PaymentsModule', () => {
    it('should be defined', () => {
        expect(PaymentsModule).toBeDefined();
    });

    it('should be a class', () => {
        expect(typeof PaymentsModule).toBe('function');
    });

    it('should have a constructor', () => {
        expect(PaymentsModule.prototype.constructor).toBeDefined();
    });
});
