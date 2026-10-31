import { Test, TestingModule } from '@nestjs/testing';
import { PrismaModule } from './prisma.module';

describe('PrismaModule', () => {
    it('should be defined', () => {
        expect(PrismaModule).toBeDefined();
    });

    it('should be a class', () => {
        expect(typeof PrismaModule).toBe('function');
    });

    it('should have a constructor', () => {
        expect(PrismaModule.prototype.constructor).toBeDefined();
    });
});
