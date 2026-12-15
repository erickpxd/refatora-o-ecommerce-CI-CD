import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaClient, Category } from '@prisma/client';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: jest.Mocked<PrismaClient>;

  const mockPrisma = {
    user: {
      findFirst: jest.fn(),
    },
    product: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    comment: {
      create: jest.fn(),
    },
    rating: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: PrismaClient,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    prisma = module.get(PrismaClient);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a product successfully', async () => {
      const createDto = {
        name: 'Test Product',
        description: 'Test Description',
        price: 99.99,
        amount: 10,
        category: Category.ELECTRONICS,
        imageUrl: 'http://example.com/image.jpg',
        avaliation: 0,
      };

      const mockUser = { id_user: BigInt(1), email: 'test@test.com' };
      const mockProduct = {
        id: BigInt(1),
        name: createDto.name,
        description: createDto.description,
        price: 9999,
        amount: createDto.amount,
        category: createDto.category,
        avaliation: 0,
        image_url: createDto.imageUrl,
        user_id_user: BigInt(1),
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      };

      mockPrisma.user.findFirst.mockResolvedValue(mockUser as any);
      mockPrisma.product.create.mockResolvedValue(mockProduct as any);

      const result = await service.create(createDto, 'test@test.com');

      expect(result.name).toBe(createDto.name);
      expect(result.price).toBe(99.99);
      expect(mockPrisma.product.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException when user not found', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null);

      await expect(
        service.create({} as any, 'nonexistent@test.com')
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      const mockProducts = [
        {
          id: BigInt(1),
          name: 'Product 1',
          description: 'Desc 1',
          price: 1000,
          amount: 5,
          category: Category.ELECTRONICS,
          avaliation: 4.5,
          image_url: null,
          user: { username: 'user1', email: 'user1@test.com' },
        },
      ];

      mockPrisma.product.findMany.mockResolvedValue(mockProducts as any);

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Product 1');
      expect(result[0].price).toBe(10);
    });

    it('should filter by category', async () => {
      mockPrisma.product.findMany.mockResolvedValue([]);

      await service.findAll(Category.ELECTRONICS);

      expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            category: Category.ELECTRONICS,
          }),
        })
      );
    });

    it.each([
      ['postgresql://localhost/qatu', { contains: 'laptop', mode: 'insensitive' }],
      ['file:./test.db', { contains: 'laptop' }],
    ])('should search by name or description with %s', async (databaseUrl, searchFilter) => {
      mockPrisma.product.findMany.mockResolvedValue([]);
      const environment = jest.replaceProperty(process, 'env', {
        ...process.env,
        DATABASE_URL: databaseUrl,
      });
      try {
        await service.findAll(undefined, 'laptop');
      } finally {
        environment.restore();
      }

      expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              { name: searchFilter },
              { description: searchFilter },
            ]),
          }),
        })
      );
    });

    it('should apply pagination', async () => {
      mockPrisma.product.findMany.mockResolvedValue([]);

      await service.findAll(undefined, undefined, undefined, 'asc', undefined, undefined, 2, 20);

      expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 20,
          take: 20,
        })
      );
    });
  });

  describe('findOne', () => {
    it('should return a product with comments', async () => {
      const mockProduct = {
        id: BigInt(1),
        name: 'Product 1',
        description: 'Desc',
        price: 1000,
        amount: 5,
        category: Category.ELECTRONICS,
        avaliation: 4.5,
        image_url: null,
        user: { username: 'user1', email: 'user1@test.com' },
        comments: [
          {
            id: BigInt(1),
            comment: 'Great product!',
            created_at: new Date(),
            user: { username: 'commenter' },
          },
        ],
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);

      const result = await service.findOne(1);

      expect(result.name).toBe('Product 1');
      expect(result.comments).toHaveLength(1);
    });

    it('should throw NotFoundException when product not found', async () => {
      mockPrisma.product.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a product successfully', async () => {
      const mockProduct = {
        id: BigInt(1),
        user_id_user: BigInt(1),
        name: 'Old Name',
        price: 1000,
      };

      const mockUpdated = {
        ...mockProduct,
        name: 'New Name',
        price: 2000,
        description: 'Updated',
        amount: 10,
        category: Category.ELECTRONICS,
        avaliation: 0,
        image_url: null,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);
      mockPrisma.product.update.mockResolvedValue(mockUpdated as any);

      const result = await service.update(1, { name: 'New Name', price: 20 }, 1, 'seller');

      expect(result.name).toBe('New Name');
      expect(result.price).toBe(20);
    });

    it('should throw NotFoundException when product not found', async () => {
      mockPrisma.product.findUnique.mockResolvedValue(null);

      await expect(
        service.update(999, {}, 1, 'seller')
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      const mockProduct = {
        id: BigInt(1),
        user_id_user: BigInt(2), // Different user
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);

      await expect(
        service.update(1, {}, 1, 'seller')
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow admin to update any product', async () => {
      const mockProduct = {
        id: BigInt(1),
        user_id_user: BigInt(2),
        name: 'Product',
        price: 1000,
        description: 'Desc',
        amount: 5,
        category: Category.ELECTRONICS,
        avaliation: 0,
        image_url: null,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);
      mockPrisma.product.update.mockResolvedValue(mockProduct as any);

      await service.update(1, { name: 'Updated' }, 1, 'admin');

      expect(mockPrisma.product.update).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should soft delete a product', async () => {
      const mockProduct = {
        id: BigInt(1),
        user_id_user: BigInt(1),
        name: 'Product',
        price: 1000,
        description: 'Desc',
        amount: 5,
        category: Category.ELECTRONICS,
        avaliation: 0,
        image_url: null,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);
      mockPrisma.product.update.mockResolvedValue({
        ...mockProduct,
        deleted_at: new Date(),
      } as any);

      const result = await service.remove(1, 1, 'seller');

      expect(mockPrisma.product.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            deleted_at: expect.any(Date),
          }),
        })
      );
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      const mockProduct = {
        id: BigInt(1),
        user_id_user: BigInt(2),
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);

      await expect(
        service.remove(1, 1, 'seller')
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('findProductsByUser', () => {
    it('should return products for a specific user', async () => {
      const mockProducts = [
        {
          id: BigInt(1),
          name: 'Product 1',
          price: 1000,
          description: 'Desc',
          amount: 5,
          category: Category.ELECTRONICS,
          avaliation: 0,
          image_url: null,
        },
      ];

      mockPrisma.product.findMany.mockResolvedValue(mockProducts as any);

      const result = await service.findProductsByUser(1);

      expect(result).toHaveLength(1);
      expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            user_id_user: BigInt(1),
          }),
        })
      );
    });
  });

  describe('createComment', () => {
    it('should create a comment successfully', async () => {
      const mockProduct = { id: BigInt(1) };
      const mockComment = {
        id: BigInt(1),
        comment: 'Great product!',
        created_at: new Date(),
        user: { username: 'user1' },
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);
      mockPrisma.comment.create.mockResolvedValue(mockComment as any);

      const result = await service.createComment(
        BigInt(1),
        BigInt(1),
        { content: 'Great product!' }
      );

      expect(result.content).toBe('Great product!');
    });

    it('should throw NotFoundException when product not found', async () => {
      mockPrisma.product.findUnique.mockResolvedValue(null);

      await expect(
        service.createComment(BigInt(999), BigInt(1), { content: 'Test' })
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('createRating', () => {
    it('should create a new rating', async () => {
      const mockProduct = { id: BigInt(1), avaliation: 0 };
      const mockRating = {
        id: BigInt(1),
        rating: 5,
        created_at: new Date(),
        user: { username: 'user1' },
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);
      mockPrisma.rating.findFirst.mockResolvedValue(null);
      mockPrisma.rating.create.mockResolvedValue(mockRating as any);
      mockPrisma.rating.findMany.mockResolvedValue([mockRating] as any);
      mockPrisma.product.update.mockResolvedValue(mockProduct as any);

      const result = await service.createRating(
        BigInt(1),
        BigInt(1),
        { rating: 5 }
      );

      expect(result.rating).toBe(5);
      expect(mockPrisma.rating.create).toHaveBeenCalled();
    });

    it('should update existing rating', async () => {
      const mockProduct = { id: BigInt(1) };
      const existingRating = { id: BigInt(1), rating: 3 };
      const updatedRating = {
        id: BigInt(1),
        rating: 5,
        created_at: new Date(),
        user: { username: 'user1' },
      };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);
      mockPrisma.rating.findFirst.mockResolvedValue(existingRating as any);
      mockPrisma.rating.update.mockResolvedValue(updatedRating as any);
      mockPrisma.rating.findMany.mockResolvedValue([updatedRating] as any);
      mockPrisma.product.update.mockResolvedValue(mockProduct as any);

      const result = await service.createRating(
        BigInt(1),
        BigInt(1),
        { rating: 5 }
      );

      expect(result.rating).toBe(5);
      expect(mockPrisma.rating.update).toHaveBeenCalled();
    });
  });

  describe('getAverageRating', () => {
    it('should calculate average rating correctly', async () => {
      const mockProduct = { id: BigInt(1) };
      const mockRatings = [
        { rating: 5 },
        { rating: 4 },
        { rating: 3 },
      ];

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);
      mockPrisma.rating.findMany.mockResolvedValue(mockRatings as any);

      const result = await service.getAverageRating(BigInt(1));

      expect(result.average).toBe(4);
      expect(result.total).toBe(3);
    });

    it('should return 0 when no ratings exist', async () => {
      const mockProduct = { id: BigInt(1) };

      mockPrisma.product.findUnique.mockResolvedValue(mockProduct as any);
      mockPrisma.rating.findMany.mockResolvedValue([]);

      const result = await service.getAverageRating(BigInt(1));

      expect(result.average).toBe(0);
      expect(result.total).toBe(0);
    });
  });
});
