import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let service: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const mockService = {
      signIn: jest.fn(),
      signUp: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login (POST /auth/signin)', () => {
    it('should sign in a user successfully', async () => {
      const body = {
        email: 'test@test.com',
        password: 'password123',
      };

      const expectedResult = {
        id: '1',
        email: 'test@test.com',
        username: 'testuser',
        role: 'user',
        access_token: 'jwt-token',
      };

      service.signIn.mockResolvedValue(expectedResult as any);

      const result = await controller.login(body);

      expect(result).toEqual(expectedResult);
      expect(service.signIn).toHaveBeenCalledWith(body.email, body.password);
    });

    it('should handle invalid credentials', async () => {
      const body = {
        email: 'wrong@test.com',
        password: 'wrongpassword',
      };

      service.signIn.mockRejectedValue(new Error('Invalid credentials'));

      await expect(controller.login(body)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('register (POST /auth/signup)', () => {
    it('should sign up a new user successfully', async () => {
      const body = {
        email: 'newuser@test.com',
        password: 'password123',
        username: 'newuser',
      };

      const expectedResult = {
        id: '1',
        email: 'newuser@test.com',
        username: 'newuser',
        role: 'user',
        access_token: 'jwt-token',
      };

      service.signUp.mockResolvedValue(expectedResult as any);

      const result = await controller.register(body);

      expect(result).toEqual(expectedResult);
      expect(service.signUp).toHaveBeenCalledWith(body.username, body.email, body.password);
    });

    it('should handle duplicate email', async () => {
      const body = {
        email: 'existing@test.com',
        password: 'password123',
        username: 'testuser',
      };

      service.signUp.mockRejectedValue(new Error('Email already exists'));

      await expect(controller.register(body)).rejects.toThrow('Email already exists');
    });

    it('should create user with all required fields', async () => {
      const body = {
        email: 'test@test.com',
        password: 'pass123',
        username: 'user123',
      };

      service.signUp.mockResolvedValue({
        id: '1',
        email: body.email,
        username: body.username,
        role: 'user',
        access_token: 'token',
      } as any);

      const result = await controller.register(body);

      expect(result).toBeDefined();
      expect(result.username).toBe(body.username);
      expect(service.signUp).toHaveBeenCalledWith(body.username, body.email, body.password);
    });
  });
});
