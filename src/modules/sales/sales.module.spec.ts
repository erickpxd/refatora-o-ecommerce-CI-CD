import { Test, TestingModule } from '@nestjs/testing';
import { SalesModule } from './sales.module';

describe('SalesModule', () => {
    it('should be defined', () => {
        expect(SalesModule).toBeDefined();
    });

    it('should be a class', () => {
        expect(typeof SalesModule).toBe('function');
    });

    it('should have a constructor', () => {
        expect(SalesModule.prototype.constructor).toBeDefined();
    });
});
