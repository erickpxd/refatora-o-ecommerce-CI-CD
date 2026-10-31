import { Test, TestingModule } from '@nestjs/testing';
import { SalesController } from './sales.controller';
import { SalesService } from './sales.service';

// Mock do SaleStatus
enum SaleStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

describe('SalesController', () => {
  let controller: SalesController;
  let service: SalesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SalesController],
      providers: [
        {
          provide: SalesService,
          useValue: {
            createSale: jest.fn(),
            approveSale: jest.fn(),
            rejectSale: jest.fn(),
            getMySales: jest.fn(),
            getMySellerSales: jest.fn(),
            getSaleById: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<SalesController>(SalesController);
    service = module.get<SalesService>(SalesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createPurchase', () => {
    it('should create a purchase', async () => {
      const mockSale = {
        id: '1',
        buyerId: '1',
        buyerName: 'Buyer',
        sellerId: '2',
        sellerName: 'Seller',
        status: SaleStatus.PENDING,
        avaliation: 0,
        products: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(service, 'createSale').mockResolvedValue(mockSale);

      const req = { user: { sub: '1' } } as any;
      const result = await controller.createPurchase(req, {
        products: [{ productId: 1, quantity: 1 }],
      });

      expect(result).toEqual(mockSale);
      expect(service.createSale).toHaveBeenCalledWith(
        { products: [{ productId: 1, quantity: 1 }] },
        BigInt(1),
      );
    });
  });

  describe('approveSale', () => {
    it('should approve a sale', async () => {
      const mockSale = {
        id: '1',
        buyerId: '1',
        buyerName: 'Buyer',
        sellerId: '2',
        sellerName: 'Seller',
        status: SaleStatus.APPROVED,
        avaliation: 0,
        products: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(service, 'approveSale').mockResolvedValue(mockSale);

      const req = { user: { sub: '2' } } as any;
      const result = await controller.approveSale('1', req);

      expect(result).toEqual(mockSale);
      expect(service.approveSale).toHaveBeenCalledWith(BigInt(1), BigInt(2));
    });
  });

  describe('rejectSale', () => {
    it('should reject a sale', async () => {
      const mockSale = {
        id: '1',
        buyerId: '1',
        buyerName: 'Buyer',
        sellerId: '2',
        sellerName: 'Seller',
        status: SaleStatus.REJECTED,
        avaliation: 0,
        products: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(service, 'rejectSale').mockResolvedValue(mockSale);

      const req = { user: { sub: '2' } } as any;
      const result = await controller.rejectSale('1', req);

      expect(result).toEqual(mockSale);
      expect(service.rejectSale).toHaveBeenCalledWith(BigInt(1), BigInt(2));
    });
  });

  describe('getMyPurchases', () => {
    it('should return user purchases', async () => {
      const mockSales = [
        {
          id: '1',
          buyerId: '1',
          buyerName: 'Buyer',
          sellerId: '2',
          sellerName: 'Seller',
          status: SaleStatus.APPROVED,
          avaliation: 0,
          products: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      jest.spyOn(service, 'getMySales').mockResolvedValue(mockSales);

      const req = { user: { sub: '1' } } as any;
      const result = await controller.getMyPurchases(req);

      expect(result).toEqual(mockSales);
      expect(service.getMySales).toHaveBeenCalledWith(BigInt(1));
    });
  });

  describe('getMySales', () => {
    it('should return seller sales', async () => {
      const mockSales = [
        {
          id: '1',
          buyerId: '1',
          buyerName: 'Buyer',
          sellerId: '2',
          sellerName: 'Seller',
          status: SaleStatus.APPROVED,
          avaliation: 0,
          products: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      jest.spyOn(service, 'getMySellerSales').mockResolvedValue(mockSales);

      const req = { user: { sub: '2' } } as any;
      const result = await controller.getMySales(req);

      expect(result).toEqual(mockSales);
      expect(service.getMySellerSales).toHaveBeenCalledWith(BigInt(2));
    });
  });

  describe('getSaleById', () => {
    it('should return sale by ID', async () => {
      const mockSale = {
        id: '1',
        buyerId: '1',
        buyerName: 'Buyer',
        sellerId: '2',
        sellerName: 'Seller',
        status: SaleStatus.APPROVED,
        avaliation: 0,
        products: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(service, 'getSaleById').mockResolvedValue(mockSale);

      const req = { user: { sub: '1' } } as any;
      const result = await controller.getSaleById('1', req);

      expect(result).toEqual(mockSale);
      expect(service.getSaleById).toHaveBeenCalledWith(BigInt(1), BigInt(1));
    });
  });
});
