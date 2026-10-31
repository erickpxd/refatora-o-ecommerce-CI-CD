import { Test, TestingModule } from '@nestjs/testing';
import { SellerRequestController } from './seller-request.controller';
import { SellerRequestService } from './seller-request.service';
import { SellerRequestStatus } from '@prisma/client';

describe('SellerRequestController', () => {
    let controller: SellerRequestController;
    let service: jest.Mocked<SellerRequestService>;

    beforeEach(async () => {
        const mockService = {
            createRequest: jest.fn(),
            getMyRequest: jest.fn(),
            cancelRequest: jest.fn(),
            getAllRequests: jest.fn(),
            getRequestById: jest.fn(),
            reviewRequest: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [SellerRequestController],
            providers: [
                {
                    provide: SellerRequestService,
                    useValue: mockService,
                },
            ],
        }).compile();

        controller = module.get<SellerRequestController>(SellerRequestController);
        service = module.get(SellerRequestService);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('createRequest', () => {
        it('should create a seller request', async () => {
            const req = { user: { sub: '1' } } as any;
            const dto = { reason: 'I want to sell products' };

            const expectedResult = {
                id: '1',
                userId: '1',
                status: 'PENDING',
                reason: dto.reason,
                adminNotes: null,
                createdAt: new Date(),
                updatedAt: new Date(),
                reviewedAt: null,
                reviewedBy: null,
                username: 'user1',
                email: 'user1@test.com',
            };

            service.createRequest.mockResolvedValue(expectedResult as any);

            const result = await controller.createRequest(req, dto);

            expect(result).toEqual(expectedResult);
            expect(service.createRequest).toHaveBeenCalledWith(BigInt(1), dto);
        });
    });

    describe('getMyRequest', () => {
        it('should return user request', async () => {
            const req = { user: { sub: '1' } } as any;

            const expectedResult = {
                id: '1',
                userId: '1',
                status: 'PENDING',
                reason: 'Test',
                adminNotes: null,
                createdAt: new Date(),
                updatedAt: new Date(),
                reviewedAt: null,
                reviewedBy: null,
                username: 'user1',
                email: 'user1@test.com',
            };

            service.getMyRequest.mockResolvedValue(expectedResult as any);

            const result = await controller.getMyRequest(req);

            expect(result).toEqual(expectedResult);
        });
    });

    describe('cancelMyRequest', () => {
        it('should cancel user request', async () => {
            const req = { user: { sub: '1' } } as any;

            service.cancelRequest.mockResolvedValue(undefined);

            await controller.cancelMyRequest(req);

            expect(service.cancelRequest).toHaveBeenCalledWith(BigInt(1));
        });
    });

    describe('getAllRequests', () => {
        it('should return all requests', async () => {
            const expectedResult = [
                {
                    id: '1',
                    userId: '1',
                    status: 'PENDING',
                    reason: 'Test',
                    adminNotes: null,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    reviewedAt: null,
                    reviewedBy: null,
                    username: 'user1',
                    email: 'user1@test.com',
                },
            ];

            service.getAllRequests.mockResolvedValue(expectedResult as any);

            const result = await controller.getAllRequests();

            expect(result).toEqual(expectedResult);
        });

        it('should filter by status', async () => {
            service.getAllRequests.mockResolvedValue([]);

            await controller.getAllRequests(SellerRequestStatus.APPROVED);

            expect(service.getAllRequests).toHaveBeenCalledWith(SellerRequestStatus.APPROVED);
        });
    });

    describe('getRequestById', () => {
        it('should return request by ID', async () => {
            const expectedResult = {
                id: '1',
                userId: '1',
                status: 'PENDING',
                reason: 'Test',
                adminNotes: null,
                createdAt: new Date(),
                updatedAt: new Date(),
                reviewedAt: null,
                reviewedBy: null,
                username: 'user1',
                email: 'user1@test.com',
            };

            service.getRequestById.mockResolvedValue(expectedResult as any);

            const result = await controller.getRequestById(1);

            expect(result).toEqual(expectedResult);
            expect(service.getRequestById).toHaveBeenCalledWith(BigInt(1));
        });
    });

    describe('reviewRequest', () => {
        it('should review a request', async () => {
            const req = { user: { sub: '1' } } as any;
            const dto = { status: 'APPROVED' as const, admin_notes: 'Approved!' };

            const expectedResult = {
                id: '1',
                userId: '2',
                status: 'APPROVED',
                reason: 'Test',
                adminNotes: 'Approved!',
                createdAt: new Date(),
                updatedAt: new Date(),
                reviewedAt: new Date(),
                reviewedBy: '1',
                username: 'user2',
                email: 'user2@test.com',
            };

            service.reviewRequest.mockResolvedValue(expectedResult as any);

            const result = await controller.reviewRequest(1, req, dto);

            expect(result).toEqual(expectedResult);
            expect(service.reviewRequest).toHaveBeenCalledWith(BigInt(1), BigInt(1), dto);
        });
    });
});
