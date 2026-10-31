import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { Role } from '@prisma/client';

describe('RolesGuard', () => {
    let guard: RolesGuard;
    let reflector: any;

    beforeEach(async () => {
        const mockReflector = {
            getAllAndOverride: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                RolesGuard,
                {
                    provide: Reflector,
                    useValue: mockReflector,
                },
            ],
        }).compile();

        guard = module.get<RolesGuard>(RolesGuard);
        reflector = module.get(Reflector);
    });

    it('should be defined', () => {
        expect(guard).toBeDefined();
    });

    it('should allow access for public routes', () => {
        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn(),
        } as unknown as ExecutionContext;

        // First call for isPublic, second for roles
        reflector.getAllAndOverride.mockReturnValueOnce(true);

        const result = guard.canActivate(mockContext);

        expect(result).toBe(true);
    });

    it('should allow access when no roles are required', () => {
        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn(),
        } as unknown as ExecutionContext;

        // First call returns false (not public), second returns undefined (no roles)
        reflector.getAllAndOverride
            .mockReturnValueOnce(false)
            .mockReturnValueOnce(undefined);

        const result = guard.canActivate(mockContext);

        expect(result).toBe(true);
    });

    it('should allow access when user has required role', () => {
        const mockRequest = {
            user: {
                role: Role.admin,
            },
        };

        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue(mockRequest),
            }),
        } as unknown as ExecutionContext;

        // Not public, requires admin role
        reflector.getAllAndOverride
            .mockReturnValueOnce(false)
            .mockReturnValueOnce([Role.admin]);

        const result = guard.canActivate(mockContext);

        expect(result).toBe(true);
    });

    it('should throw ForbiddenException when user does not have required role', () => {
        const mockRequest = {
            user: {
                role: Role.user,
            },
        };

        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue(mockRequest),
            }),
        } as unknown as ExecutionContext;

        // Not public, requires admin role
        reflector.getAllAndOverride
            .mockReturnValueOnce(false)
            .mockReturnValueOnce([Role.admin]);

        expect(() => guard.canActivate(mockContext)).toThrow(ForbiddenException);
    });

    it('should allow access when user has one of multiple required roles', () => {
        const mockRequest = {
            user: {
                role: Role.seller,
            },
        };

        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue(mockRequest),
            }),
        } as unknown as ExecutionContext;

        // Not public, requires admin or seller
        reflector.getAllAndOverride
            .mockReturnValueOnce(false)
            .mockReturnValueOnce([Role.admin, Role.seller]);

        const result = guard.canActivate(mockContext);

        expect(result).toBe(true);
    });

    it('should throw ForbiddenException when user is not authenticated', () => {
        const mockRequest = {
            user: undefined,
        };

        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue(mockRequest),
            }),
        } as unknown as ExecutionContext;

        // Not public, requires admin
        reflector.getAllAndOverride
            .mockReturnValueOnce(false)
            .mockReturnValueOnce([Role.admin]);

        expect(() => guard.canActivate(mockContext)).toThrow(ForbiddenException);
    });
});
