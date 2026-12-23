import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: any;

  beforeEach(async () => {
    const mockPrisma = {
      user: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prisma = module.get(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createData = {
        email: 'test@test.com',
        username: 'testuser',
        password: 'hashedpassword',
        role: Role.user,
      };

      const mockUser = {
        id_user: BigInt(1),
        ...createData,
        created_at: new Date(),
        updated_at: new Date(),
      };

      prisma.user.create.mockResolvedValue(mockUser);

      const result = await service.create(createData);

      expect(result).toEqual(mockUser);
      expect(prisma.user.create).toHaveBeenCalledWith({ data: createData });
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const mockUsers = [
        {
          id_user: BigInt(1),
          email: 'user1@test.com',
          username: 'user1',
          role: Role.user,
        },
        {
          id_user: BigInt(2),
          email: 'user2@test.com',
          username: 'user2',
          role: Role.seller,
        },
      ];

      prisma.user.findMany.mockResolvedValue(mockUsers);

      const result = await service.findAll();

      expect(result).toEqual(mockUsers);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when no users', async () => {
      prisma.user.findMany.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should find user by id (number)', async () => {
      const mockUser = {
        id_user: 1,
        email: 'test@test.com',
        username: 'testuser',
      };

      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findOne(1);

      expect(result).toEqual(mockUser);
    });

    it('should find user by id (bigint)', async () => {
      const mockUser = {
        id_user: BigInt(1),
        email: 'test@test.com',
        username: 'testuser',
      };

      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findOne(BigInt(1));

      expect(result).toEqual(mockUser);
    });

    it('should find user by id (string)', async () => {
      const mockUser = {
        id_user: 1,
        email: 'test@test.com',
        username: 'testuser',
      };

      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findOne('1');

      expect(result).toEqual(mockUser);
    });

    it('should return null when user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const result = await service.findOne(999);

      expect(result).toBeNull();
    });
  });

  describe('findUserByEmail', () => {
    it('should find user by email', async () => {
      const mockUser = {
        id_user: BigInt(1),
        email: 'test@test.com',
        username: 'testuser',
      };

      prisma.user.findFirst.mockResolvedValue(mockUser);

      const result = await service.findUserByEmail('test@test.com');

      expect(result).toEqual(mockUser);
      expect(prisma.user.findFirst).toHaveBeenCalledWith({
        where: { email: 'test@test.com' },
      });
    });

    it('should return null when email not found', async () => {
      prisma.user.findFirst.mockResolvedValue(null);

      const result = await service.findUserByEmail('notfound@test.com');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update user by id (number)', async () => {
      const updateData = { username: 'updatedname' };
      const mockUpdatedUser = {
        id_user: 1,
        email: 'test@test.com',
        username: 'updatedname',
      };

      prisma.user.update.mockResolvedValue(mockUpdatedUser);

      const result = await service.update(1, updateData);

      expect(result.username).toBe('updatedname');
    });

    it('should update user by id (bigint)', async () => {
      const updateData = { email: 'newemail@test.com' };
      const mockUpdatedUser = {
        id_user: BigInt(1),
        email: 'newemail@test.com',
        username: 'testuser',
      };

      prisma.user.update.mockResolvedValue(mockUpdatedUser);

      const result = await service.update(BigInt(1), updateData);

      expect(result.email).toBe('newemail@test.com');
    });

    it('should update user by id (string)', async () => {
      const updateData = { role: Role.seller };
      const mockUpdatedUser = {
        id_user: 1,
        email: 'test@test.com',
        username: 'testuser',
        role: Role.seller,
      };

      prisma.user.update.mockResolvedValue(mockUpdatedUser);

      const result = await service.update('1', updateData);

      expect(result.role).toBe(Role.seller);
    });
  });

  describe('remove', () => {
    it('should remove user by id (number)', async () => {
      const mockUser = {
        id_user: 1,
        email: 'test@test.com',
        username: 'testuser',
      };

      prisma.user.delete.mockResolvedValue(mockUser);

      const result = await service.remove(1);

      expect(result).toEqual(mockUser);
    });

    it('should remove user by id (bigint)', async () => {
      const mockUser = {
        id_user: BigInt(1),
        email: 'test@test.com',
        username: 'testuser',
      };

      prisma.user.delete.mockResolvedValue(mockUser);

      const result = await service.remove(BigInt(1));

      expect(result).toEqual(mockUser);
    });

    it('should remove user by id (string)', async () => {
      const mockUser = {
        id_user: 1,
        email: 'test@test.com',
        username: 'testuser',
      };

      prisma.user.delete.mockResolvedValue(mockUser);

      const result = await service.remove('1');

      expect(result).toEqual(mockUser);
    });
  });
});
