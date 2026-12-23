import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { Category, Role } from '@prisma/client';

describe('ProductsController', () => {
  let controller: ProductsController;
  let service: any;

  beforeEach(async () => {
    const mockService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      findProductsByUser: jest.fn(),
      createComment: jest.fn(),
      createRating: jest.fn(),
      getAverageRating: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
    service = module.get(ProductsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAll', () => {
    it('should return all products', async () => {
      const mockProducts = [
        { id: '1', name: 'Product 1', price: 10 },
        { id: '2', name: 'Product 2', price: 20 },
      ];

      service.findAll.mockResolvedValue(mockProducts);

      const result = await controller.getAll();

      expect(result).toEqual(mockProducts);
      expect(service.findAll).toHaveBeenCalled();
    });

    it('should filter by category', async () => {
      service.findAll.mockResolvedValue([]);

      await controller.getAll('electronics');

      expect(service.findAll).toHaveBeenCalledWith(
        Category.ELECTRONICS,
        undefined,
        undefined,
        'asc',
        undefined,
        undefined,
        1,
        10
      );
    });

    it('should apply search filter', async () => {
      service.findAll.mockResolvedValue([]);

      await controller.getAll(undefined, 'laptop');

      expect(service.findAll).toHaveBeenCalledWith(
        undefined,
        'laptop',
        undefined,
        'asc',
        undefined,
        undefined,
        1,
        10
      );
    });

    it('should apply pagination', async () => {
      service.findAll.mockResolvedValue([]);

      await controller.getAll(undefined, undefined, undefined, 'desc', undefined, undefined, 2, 20);

      expect(service.findAll).toHaveBeenCalledWith(
        undefined,
        undefined,
        undefined,
        'desc',
        undefined,
        undefined,
        2,
        20
      );
    });

    it('should apply price filters', async () => {
      service.findAll.mockResolvedValue([]);

      await controller.getAll(undefined, undefined, undefined, 'asc', 10, 100, 1, 10);

      expect(service.findAll).toHaveBeenCalledWith(
        undefined,
        undefined,
        undefined,
        'asc',
        10,
        100,
        1,
        10
      );
    });
  });

  describe('getOne', () => {
    it('should return a product by id', async () => {
      const mockProduct = {
        id: '1',
        name: 'Test Product',
        price: 99.99,
      };

      service.findOne.mockResolvedValue(mockProduct);

      const result = await controller.getOne(1);

      expect(result).toEqual(mockProduct);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('getMyProducts', () => {
    it('should return products for authenticated user', async () => {
      const mockProducts = [
        { id: '1', name: 'My Product' },
      ];

      const mockReq = {
        user: { sub: '1', email: 'seller@test.com', role: Role.seller },
      };

      service.findProductsByUser.mockResolvedValue(mockProducts);

      const result = await controller.getMyProducts(mockReq as any);

      expect(result).toEqual(mockProducts);
      expect(service.findProductsByUser).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should create a new product', async () => {
      const createDto = {
        name: 'New Product',
        description: 'Description',
        price: 50,
        amount: 10,
        category: Category.ELECTRONICS,
        imageUrl: 'https://example.com/image.jpg',
        avaliation: 0,
      };

      const mockProduct = {
        id: '1',
        ...createDto,
      };

      const mockReq = {
        user: { sub: '1', email: 'seller@test.com', role: Role.seller },
      };

      service.create.mockResolvedValue(mockProduct);

      const result = await controller.create(mockReq as any, createDto);

      expect(result).toEqual(mockProduct);
      expect(service.create).toHaveBeenCalledWith(createDto, 'seller@test.com');
    });
  });

  describe('update', () => {
    it('should update a product', async () => {
      const updateDto = { name: 'Updated Name' };

      const mockUpdatedProduct = {
        id: '1',
        name: 'Updated Name',
        price: 50,
      };

      const mockReq = {
        user: { sub: '1', email: 'seller@test.com', role: Role.seller },
      };

      service.update.mockResolvedValue(mockUpdatedProduct);

      const result = await controller.update(1, mockReq as any, updateDto);

      expect(result).toEqual(mockUpdatedProduct);
      expect(service.update).toHaveBeenCalledWith(1, updateDto, 1, Role.seller);
    });

    it('should allow admin to update any product', async () => {
      const updateDto = { price: 100 };

      const mockReq = {
        user: { sub: '2', email: 'admin@test.com', role: Role.admin },
      };

      service.update.mockResolvedValue({ id: '1', price: 100 });

      await controller.update(1, mockReq as any, updateDto);

      expect(service.update).toHaveBeenCalledWith(1, updateDto, 2, Role.admin);
    });
  });

  describe('remove', () => {
    it('should remove a product', async () => {
      const mockDeletedProduct = {
        id: '1',
        name: 'Deleted Product',
      };

      const mockReq = {
        user: { sub: '1', email: 'seller@test.com', role: Role.seller },
      };

      service.remove.mockResolvedValue(mockDeletedProduct);

      const result = await controller.remove(1, mockReq as any);

      expect(result).toEqual(mockDeletedProduct);
      expect(service.remove).toHaveBeenCalledWith(1, 1, Role.seller);
    });
  });

  describe('createComment', () => {
    it('should create a comment for a product', async () => {
      const createCommentDto = { content: 'Great product!' };

      const mockComment = {
        id: '1',
        content: 'Great product!',
        username: 'testuser',
      };

      const mockReq = {
        user: { sub: '1', email: 'user@test.com', role: Role.user },
      };

      service.createComment.mockResolvedValue(mockComment);

      const result = await controller.createComment('1', mockReq as any, createCommentDto);

      expect(result).toEqual(mockComment);
      expect(service.createComment).toHaveBeenCalledWith(
        BigInt(1),
        BigInt(1),
        createCommentDto
      );
    });
  });

  describe('createRating', () => {
    it('should create a rating for a product', async () => {
      const createRatingDto = { rating: 5 };

      const mockRating = {
        id: '1',
        rating: 5,
        username: 'testuser',
      };

      const mockReq = {
        user: { sub: '1', email: 'user@test.com', role: Role.user },
      };

      service.createRating.mockResolvedValue(mockRating);

      const result = await controller.createRating('1', mockReq as any, createRatingDto);

      expect(result).toEqual(mockRating);
      expect(service.createRating).toHaveBeenCalledWith(
        BigInt(1),
        BigInt(1),
        createRatingDto
      );
    });
  });

  describe('getAverageRating', () => {
    it('should return average rating for a product', async () => {
      const mockAverage = {
        average: 4.5,
        total: 10,
      };

      service.getAverageRating.mockResolvedValue(mockAverage);

      const result = await controller.getAverageRating('1');

      expect(result).toEqual(mockAverage);
      expect(service.getAverageRating).toHaveBeenCalledWith(BigInt(1));
    });
  });
});
