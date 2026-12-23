import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './app.module';

describe('AppModule', () => {
    it('should be defined', () => {
        expect(AppModule).toBeDefined();
    });

    it('should be a class', () => {
        expect(typeof AppModule).toBe('function');
    });

    it('should have a constructor', () => {
        expect(AppModule.prototype.constructor).toBeDefined();
    });
});
