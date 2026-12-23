import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';

describe('UsersController', () => {
  let controller: UsersController;
  let service: any;

  beforeEach(async () => {
    const mockService = {
      findOne: jest.fn(),
      findAll: jest.fn(),
      findUserByEmail: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return user profile successfully', async () => {
      const mockUser = {
        id_user: BigInt(1),
        username: 'testuser',
        email: 'test@test.com',
        role: Role.user,
        created_at: new Date(),
        updated_at: new Date(),
      };

      const mockRequest = {
        user: { sub: '1', email: 'test@test.com', username: 'testuser', role: Role.user },
      };

      service.findOne.mockResolvedValue(mockUser);

      const result = await controller.getProfile(mockRequest as any);

      expect(result).toBeDefined();
      expect(result.username).toBe('testuser');
      expect(result.email).toBe('test@test.com');
    });

    it('should throw NotFoundException when user not found', async () => {
      const mockRequest = {
        user: { sub: '999', email: 'notfound@test.com', username: 'notfound', role: Role.user },
      };

      service.findOne.mockResolvedValue(null);

      await expect(controller.getProfile(mockRequest as any)).rejects.toThrow(NotFoundException);
    });

    it('should convert BigInt fields to string in response', async () => {
      const mockUser = {
        id_user: BigInt(123456789),
        username: 'bigintuser',
        email: 'bigint@test.com',
        role: Role.seller,
        created_at: new Date(),
        updated_at: new Date(),
      };

      const mockRequest = {
        user: { sub: '123456789', email: 'bigint@test.com', username: 'bigintuser', role: Role.seller },
      };

      service.findOne.mockResolvedValue(mockUser);

      const result = await controller.getProfile(mockRequest as any);

      expect(result.id_user).toBe('123456789');
    });

    it('should use user.sub as userId for lookup', async () => {
      const mockUser = {
        id_user: BigInt(42),
        username: 'testuser',
        email: 'test@test.com',
        role: Role.user,
      };

      const mockRequest = {
        user: { sub: '42', email: 'test@test.com', username: 'testuser', role: Role.user },
      };

      service.findOne.mockResolvedValue(mockUser);

      await controller.getProfile(mockRequest as any);

      expect(service.findOne).toHaveBeenCalledWith('42');
    });
  });
});
