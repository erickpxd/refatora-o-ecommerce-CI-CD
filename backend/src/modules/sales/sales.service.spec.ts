import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { SalesService } from './sales.service';

// Mock do SaleStatus
enum SaleStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

describe('SalesService', () => {
  let service: SalesService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SalesService,
        {
          provide: PrismaService,
          useValue: {
            product: {
              findMany: jest.fn(),
              update: jest.fn(),
            },
            sale: {
              create: jest.fn(),
              findUnique: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
            },
            $transaction: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<SalesService>(SalesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createSale', () => {
    it('should throw NotFoundException if product not found', async () => {
      jest.spyOn(prisma.product, 'findMany').mockResolvedValue([]);

      await expect(
        service.createSale(
          {
            products: [{ productId: 1, quantity: 1 }],
          },
          BigInt(1),
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if insufficient stock', async () => {
      jest.spyOn(prisma.product, 'findMany').mockResolvedValue([
        {
          id: BigInt(1),
          name: 'Test Product',
          price: 100,
          description: 'Test',
          category: 'ELECTRONICS' as any,
          avaliation: 0,
          amount: 0,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
          user_id_user: BigInt(2),
          user: {
            id_user: BigInt(2),
            username: 'seller',
          },
        },
      ] as any);

      await expect(
        service.createSale(
          {
            products: [{ productId: 1, quantity: 1 }],
          },
          BigInt(1),
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if buying own products', async () => {
      jest.spyOn(prisma.product, 'findMany').mockResolvedValue([
        {
          id: BigInt(1),
          name: 'Test Product',
          price: 100,
          amount: 10,
          user_id_user: BigInt(1), // Same as buyer
          user: {
            id_user: BigInt(1),
            username: 'buyer',
          },
        },
      ] as any);

      await expect(
        service.createSale(
          {
            products: [{ productId: 1, quantity: 1 }],
          },
          BigInt(1),
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if products from different sellers', async () => {
      jest.spyOn(prisma.product, 'findMany').mockResolvedValue([
        {
          id: BigInt(1),
          name: 'Product 1',
          price: 100,
          amount: 10,
          user_id_user: BigInt(2), // Seller 2
          user: { id_user: BigInt(2), username: 'seller1' },
        },
        {
          id: BigInt(2),
          name: 'Product 2',
          price: 50,
          amount: 5,
          user_id_user: BigInt(3), // Seller 3 - different seller
          user: { id_user: BigInt(3), username: 'seller2' },
        },
      ] as any);

      await expect(
        service.createSale(
          {
            products: [
              { productId: 1, quantity: 1 },
              { productId: 2, quantity: 1 },
            ],
          },
          BigInt(1),
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create sale successfully with transaction', async () => {
      const mockProduct = {
        id: BigInt(1),
        name: 'Test Product',
        price: 100,
        amount: 10,
        user_id_user: BigInt(2),
        user: { id_user: BigInt(2), username: 'seller' },
      };

      const mockSale = {
        id: BigInt(1),
        user_id_user: BigInt(1),
        seller_id_user: BigInt(2),
        status: 'APPROVED',
        avaliation: 0,
        created_at: new Date(),
        updated_at: new Date(),
        buyer: { id_user: BigInt(1), username: 'buyer' },
        seller: { id_user: BigInt(2), username: 'seller' },
        products: [
          {
            quantity: 2,
            product: {
              id: BigInt(1),
              name: 'Test Product',
              price: 100,
              amount: 8,
            },
          },
        ],
      };

      jest.spyOn(prisma.product, 'findMany').mockResolvedValue([mockProduct] as any);
      (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
        const mockTx = {
          product: {
            update: jest.fn().mockResolvedValue(mockProduct),
          },
          sale: {
            create: jest.fn().mockResolvedValue(mockSale),
          },
        };
        return callback(mockTx);
      });

      const result = await service.createSale(
        { products: [{ productId: 1, quantity: 2 }] },
        BigInt(1),
      );

      expect(result.status).toBe('APPROVED');
      expect(result.buyerId).toBe('1');
      expect(result.sellerId).toBe('2');
    });
  });

  describe('approveSale', () => {
    it('should throw NotFoundException if sale not found', async () => {
      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue(null);

      await expect(service.approveSale(BigInt(1), BigInt(1))).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if not the seller', async () => {
      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue({
        id: BigInt(1),
        seller_id_user: BigInt(2),
        user_id_user: BigInt(1),
        status: SaleStatus.PENDING,
        avaliation: 0,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
        buyer: { id_user: BigInt(1), username: 'buyer' },
        seller: { id_user: BigInt(2), username: 'seller' },
        products: [],
      } as any);

      await expect(service.approveSale(BigInt(1), BigInt(3))).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw BadRequestException if sale already processed', async () => {
      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue({
        id: BigInt(1),
        seller_id_user: BigInt(2),
        status: SaleStatus.APPROVED,
        products: [],
      } as any);

      await expect(service.approveSale(BigInt(1), BigInt(2))).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should approve sale and reduce stock successfully', async () => {
      const mockSale = {
        id: BigInt(1),
        seller_id_user: BigInt(2),
        user_id_user: BigInt(1),
        status: SaleStatus.PENDING,
        avaliation: 0,
        created_at: new Date(),
        updated_at: new Date(),
        buyer: { id_user: BigInt(1), username: 'buyer' },
        seller: { id_user: BigInt(2), username: 'seller' },
        products: [
          {
            quantity: 2,
            product: {
              id: BigInt(1),
              name: 'Test Product',
              price: 100,
              amount: 10,
            },
          },
        ],
      };

      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue(mockSale as any);
      (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
        const mockTx = {
          sale: {
            update: jest.fn().mockResolvedValue({
              ...mockSale,
              status: SaleStatus.APPROVED,
            }),
          },
          product: {
            update: jest.fn().mockResolvedValue({}),
          },
        };
        return callback(mockTx);
      });

      const result = await service.approveSale(BigInt(1), BigInt(2));

      expect(result.status).toBe('APPROVED');
    });

    it('should throw BadRequestException if insufficient stock on approval', async () => {
      const mockSale = {
        id: BigInt(1),
        seller_id_user: BigInt(2),
        user_id_user: BigInt(1),
        status: SaleStatus.PENDING,
        products: [
          {
            quantity: 10,
            product: {
              id: BigInt(1),
              name: 'Test Product',
              price: 100,
              amount: 5, // Less than quantity
            },
          },
        ],
      };

      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue(mockSale as any);

      await expect(service.approveSale(BigInt(1), BigInt(2))).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('rejectSale', () => {
    it('should throw NotFoundException if sale not found', async () => {
      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue(null);

      await expect(service.rejectSale(BigInt(1), BigInt(1))).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if not the seller', async () => {
      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue({
        id: BigInt(1),
        seller_id_user: BigInt(2),
        status: SaleStatus.PENDING,
      } as any);

      await expect(service.rejectSale(BigInt(1), BigInt(3))).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should reject sale successfully', async () => {
      const mockSale = {
        id: BigInt(1),
        seller_id_user: BigInt(2),
        user_id_user: BigInt(1),
        status: SaleStatus.PENDING,
        avaliation: 0,
        created_at: new Date(),
        updated_at: new Date(),
        buyer: { id_user: BigInt(1), username: 'buyer' },
        seller: { id_user: BigInt(2), username: 'seller' },
        products: [],
      };

      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue(mockSale as any);
      jest.spyOn(prisma.sale, 'update').mockResolvedValue({
        ...mockSale,
        status: SaleStatus.REJECTED,
      } as any);

      const result = await service.rejectSale(BigInt(1), BigInt(2));

      expect(result.status).toBe(SaleStatus.REJECTED);
    });
  });

  describe('getMySales', () => {
    it('should return user sales', async () => {
      const mockSales = [
        {
          id: BigInt(1),
          user_id_user: BigInt(1),
          seller_id_user: BigInt(2),
          status: SaleStatus.APPROVED,
          avaliation: 0,
          created_at: new Date(),
          updated_at: new Date(),
          buyer: { id_user: BigInt(1), username: 'buyer' },
          seller: { id_user: BigInt(2), username: 'seller' },
          products: [],
        },
      ];

      jest.spyOn(prisma.sale, 'findMany').mockResolvedValue(mockSales as any);

      const result = await service.getMySales(BigInt(1));

      expect(result).toHaveLength(1);
      expect(result[0].buyerId).toBe('1');
    });
  });

  describe('getMySellerSales', () => {
    it('should return seller sales', async () => {
      const mockSales = [
        {
          id: BigInt(1),
          user_id_user: BigInt(1),
          seller_id_user: BigInt(2),
          status: SaleStatus.APPROVED,
          avaliation: 0,
          created_at: new Date(),
          updated_at: new Date(),
          buyer: { id_user: BigInt(1), username: 'buyer' },
          seller: { id_user: BigInt(2), username: 'seller' },
          products: [],
        },
      ];

      jest.spyOn(prisma.sale, 'findMany').mockResolvedValue(mockSales as any);

      const result = await service.getMySellerSales(BigInt(2));

      expect(result).toHaveLength(1);
      expect(result[0].sellerId).toBe('2');
    });
  });

  describe('getSaleById', () => {
    it('should throw NotFoundException if sale not found', async () => {
      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue(null);

      await expect(service.getSaleById(BigInt(1), BigInt(1))).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if user is not buyer or seller', async () => {
      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue({
        id: BigInt(1),
        user_id_user: BigInt(2),
        seller_id_user: BigInt(3),
      } as any);

      await expect(service.getSaleById(BigInt(1), BigInt(1))).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should return sale for buyer', async () => {
      const mockSale = {
        id: BigInt(1),
        user_id_user: BigInt(1),
        seller_id_user: BigInt(2),
        status: SaleStatus.APPROVED,
        avaliation: 0,
        created_at: new Date(),
        updated_at: new Date(),
        buyer: { id_user: BigInt(1), username: 'buyer' },
        seller: { id_user: BigInt(2), username: 'seller' },
        products: [],
      };

      jest.spyOn(prisma.sale, 'findUnique').mockResolvedValue(mockSale as any);

      const result = await service.getSaleById(BigInt(1), BigInt(1));

      expect(result.id).toBe('1');
      expect(result.buyerId).toBe('1');
    });
  });
});
