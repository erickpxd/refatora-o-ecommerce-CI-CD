import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { ConflictException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as argon2 from 'argon2';

jest.mock('argon2', () => ({
  hash: jest.fn(),
  verify: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let usersService: any;
  let jwtService: any;

  beforeEach(async () => {
    const mockJwtService = {
      sign: jest.fn().mockReturnValue('fake-jwt-token'),
    };

    const mockUsersService = {
      findUserByEmail: jest.fn(),
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signIn', () => {
    it('should sign in user with valid credentials', async () => {
      const mockUser = {
        id_user: BigInt(1),
        email: 'test@test.com',
        username: 'testuser',
        password: 'hashed-password',
        role: Role.user,
      };

      usersService.findUserByEmail.mockResolvedValue(mockUser);
      (argon2.verify as jest.Mock).mockResolvedValue(true);

      const result = await service.signIn('test@test.com', 'password123');

      expect(result.email).toBe('test@test.com');
      expect(result.username).toBe('testuser');
      expect(result.access_token).toBe('fake-jwt-token');
      expect(result.role).toBe(Role.user);
    });

    it('should throw ConflictException when user not found', async () => {
      usersService.findUserByEmail.mockResolvedValue(null);

      await expect(
        service.signIn('notfound@test.com', 'password123')
      ).rejects.toThrow(new ConflictException('User not exists'));
    });

    it('should throw ConflictException when password is wrong', async () => {
      const mockUser = {
        id_user: BigInt(1),
        email: 'test@test.com',
        password: 'hashed-password',
        role: Role.user,
      };

      usersService.findUserByEmail.mockResolvedValue(mockUser);
      (argon2.verify as jest.Mock).mockResolvedValue(false);

      await expect(
        service.signIn('test@test.com', 'wrongpassword')
      ).rejects.toThrow(new ConflictException('Wrong password'));
    });

    it('should return correct payload structure', async () => {
      const mockUser = {
        id_user: BigInt(123),
        email: 'test@test.com',
        username: 'testuser',
        password: 'hashed-password',
        role: Role.seller,
      };

      usersService.findUserByEmail.mockResolvedValue(mockUser);
      (argon2.verify as jest.Mock).mockResolvedValue(true);

      const result = await service.signIn('test@test.com', 'password123');

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('username');
      expect(result).toHaveProperty('role');
      expect(result).toHaveProperty('access_token');
      expect(result.id).toBe('123');
    });
  });

  describe('signUp', () => {
    it('should register a new user successfully', async () => {
      const mockNewUser = {
        id_user: BigInt(1),
        email: 'newuser@test.com',
        username: 'newuser',
        password: 'hashed-password',
        role: Role.user,
      };

      usersService.findUserByEmail.mockResolvedValue(null);
      (argon2.hash as jest.Mock).mockResolvedValue('hashed-password');
      usersService.create.mockResolvedValue(mockNewUser);

      const result = await service.signUp('newuser', 'newuser@test.com', 'password123');

      expect(result.email).toBe('newuser@test.com');
      expect(result.username).toBe('newuser');
      expect(result.access_token).toBe('fake-jwt-token');
      expect(result.role).toBe(Role.user);
    });

    it('should throw ConflictException when user already exists', async () => {
      usersService.findUserByEmail.mockResolvedValue({
        id_user: BigInt(1),
        email: 'existing@test.com',
      });

      await expect(
        service.signUp('testuser', 'existing@test.com', 'password123')
      ).rejects.toThrow(new ConflictException('User already exists'));
    });

    it('should throw ConflictException when username is missing', async () => {
      usersService.findUserByEmail.mockResolvedValue(null);

      await expect(
        service.signUp('', 'test@test.com', 'password123')
      ).rejects.toThrow(new ConflictException('Username is required'));
    });

    it('should throw ConflictException when username is undefined', async () => {
      usersService.findUserByEmail.mockResolvedValue(null);

      await expect(
        service.signUp(undefined as any, 'test@test.com', 'password123')
      ).rejects.toThrow(new ConflictException('Username is required'));
    });

    it('should hash password before saving', async () => {
      const mockNewUser = {
        id_user: BigInt(1),
        email: 'test@test.com',
        username: 'testuser',
        password: 'hashed-password',
        role: Role.user,
      };

      usersService.findUserByEmail.mockResolvedValue(null);
      (argon2.hash as jest.Mock).mockResolvedValue('super-hashed-password');
      usersService.create.mockResolvedValue(mockNewUser);

      await service.signUp('testuser', 'test@test.com', 'plainpassword');

      expect(argon2.hash).toHaveBeenCalledWith('plainpassword');
      expect(usersService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          password: 'super-hashed-password',
        })
      );
    });

    it('should create user with correct role', async () => {
      const mockNewUser = {
        id_user: BigInt(1),
        email: 'test@test.com',
        username: 'testuser',
        password: 'hashed',
        role: Role.user,
      };

      usersService.findUserByEmail.mockResolvedValue(null);
      (argon2.hash as jest.Mock).mockResolvedValue('hashed');
      usersService.create.mockResolvedValue(mockNewUser);

      await service.signUp('testuser', 'test@test.com', 'password123');

      expect(usersService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          role: Role.user,
        })
      );
    });

    it('should call jwtService.sign with correct payload', async () => {
      const mockNewUser = {
        id_user: BigInt(42),
        email: 'test@test.com',
        username: 'testuser',
        password: 'hashed',
        role: Role.user,
      };

      usersService.findUserByEmail.mockResolvedValue(null);
      (argon2.hash as jest.Mock).mockResolvedValue('hashed');
      usersService.create.mockResolvedValue(mockNewUser);

      await service.signUp('testuser', 'test@test.com', 'password123');

      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: '42',
        email: 'test@test.com',
        username: 'testuser',
        role: Role.user,
      });
    });
  });
});
