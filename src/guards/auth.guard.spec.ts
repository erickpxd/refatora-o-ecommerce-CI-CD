import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';

describe('AuthGuard', () => {
    let guard: AuthGuard;
    let jwtService: any;
    let reflector: any;
    let configService: any;

    beforeEach(async () => {
        const mockJwtService = {
            verifyAsync: jest.fn(),
        };

        const mockConfigService = {
            get: jest.fn().mockReturnValue('test-secret'),
        };

        const mockReflector = {
            getAllAndOverride: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthGuard,
                {
                    provide: JwtService,
                    useValue: mockJwtService,
                },
                {
                    provide: ConfigService,
                    useValue: mockConfigService,
                },
                {
                    provide: Reflector,
                    useValue: mockReflector,
                },
            ],
        }).compile();

        guard = module.get<AuthGuard>(AuthGuard);
        jwtService = module.get(JwtService);
        configService = module.get(ConfigService);
        reflector = module.get(Reflector);
    });

    it('should be defined', () => {
        expect(guard).toBeDefined();
    });

    it('should allow access for public routes', async () => {
        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn(),
            }),
        } as unknown as ExecutionContext;

        reflector.getAllAndOverride.mockReturnValue(true);

        const result = await guard.canActivate(mockContext);

        expect(result).toBe(true);
    });

    it('should deny access when no token is provided', async () => {
        const mockRequest = {
            headers: {},
        };

        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue(mockRequest),
            }),
        } as unknown as ExecutionContext;

        reflector.getAllAndOverride.mockReturnValue(false);

        await expect(guard.canActivate(mockContext)).rejects.toThrow(UnauthorizedException);
    });

    it('should allow access with valid token', async () => {
        const mockPayload = {
            sub: '1',
            email: 'test@test.com',
            username: 'testuser',
            role: 'user',
        };

        const mockRequest = {
            headers: {
                authorization: 'Bearer valid-token',
            },
        };

        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue(mockRequest),
            }),
        } as unknown as ExecutionContext;

        reflector.getAllAndOverride.mockReturnValue(false);
        jwtService.verifyAsync.mockResolvedValue(mockPayload);

        const result = await guard.canActivate(mockContext);

        expect(result).toBe(true);
        expect(mockRequest['user']).toEqual(mockPayload);
    });

    it('should deny access with invalid token', async () => {
        const mockRequest = {
            headers: {
                authorization: 'Bearer invalid-token',
            },
        };

        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue(mockRequest),
            }),
        } as unknown as ExecutionContext;

        reflector.getAllAndOverride.mockReturnValue(false);
        jwtService.verifyAsync.mockRejectedValue(new Error('Invalid token'));

        await expect(guard.canActivate(mockContext)).rejects.toThrow(UnauthorizedException);
    });

    it('should extract token from cookie', async () => {
        const mockPayload = {
            sub: '1',
            email: 'test@test.com',
            username: 'testuser',
            role: 'user',
        };

        const mockRequest = {
            headers: {
                cookie: 'accessToken=cookie-token',
            },
        };

        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn().mockReturnValue({
                getRequest: jest.fn().mockReturnValue(mockRequest),
            }),
        } as unknown as ExecutionContext;

        reflector.getAllAndOverride.mockReturnValue(false);
        jwtService.verifyAsync.mockResolvedValue(mockPayload);

        const result = await guard.canActivate(mockContext);

        expect(result).toBe(true);
    });
});
