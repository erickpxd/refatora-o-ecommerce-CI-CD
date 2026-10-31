import { Test, TestingModule } from '@nestjs/testing';
import { SellerRequestService } from './seller-request.service';
import { PrismaClient } from '@prisma/client';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { SellerRequestStatus, Role } from '@prisma/client';

describe('SellerRequestService', () => {
    let service: SellerRequestService;
    let prisma: any;

    beforeEach(async () => {
        const mockPrisma = {
            sellerRequest: {
                findUnique: jest.fn(),
                findMany: jest.fn(),
                create: jest.fn(),
                update: jest.fn(),
                delete: jest.fn(),
            },
            user: {
                findUnique: jest.fn(),
                update: jest.fn(),
            },
            $transaction: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                SellerRequestService,
                {
                    provide: PrismaClient,
                    useValue: mockPrisma,
                },
            ],
        }).compile();

        service = module.get<SellerRequestService>(SellerRequestService);
        prisma = module.get(PrismaClient);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createRequest', () => {
        it('should create a seller request successfully', async () => {
            const userId = BigInt(1);
            const dto = { reason: 'I want to sell products' };

            prisma.user.findUnique.mockResolvedValue({ role: Role.user });
            prisma.sellerRequest.findUnique.mockResolvedValue(null);

            const mockRequest = {
                id: BigInt(1),
                user_id: userId,
                status: SellerRequestStatus.PENDING,
                reason: dto.reason,
                admin_notes: null,
                created_at: new Date(),
                updated_at: new Date(),
                reviewed_at: null,
                reviewed_by: null,
                user: { username: 'user1', email: 'user1@test.com' },
            };

            prisma.sellerRequest.create.mockResolvedValue(mockRequest);

            const result = await service.createRequest(userId, dto);

            expect(result.status).toBe(SellerRequestStatus.PENDING);
            expect(result.reason).toBe(dto.reason);
        });

        it('should throw NotFoundException if user not found', async () => {
            const userId = BigInt(1);
            const dto = { reason: 'Test' };

            prisma.user.findUnique.mockResolvedValue(null);

            await expect(service.createRequest(userId, dto)).rejects.toThrow(NotFoundException);
        });

        it('should throw ConflictException if user is already a seller', async () => {
            const userId = BigInt(1);
            const dto = { reason: 'I want to sell products' };

            prisma.user.findUnique.mockResolvedValue({ role: Role.seller });

            await expect(service.createRequest(userId, dto)).rejects.toThrow(ConflictException);
        });

        it('should throw ConflictException if user is admin', async () => {
            const userId = BigInt(1);
            const dto = { reason: 'Test' };

            prisma.user.findUnique.mockResolvedValue({ role: Role.admin });

            await expect(service.createRequest(userId, dto)).rejects.toThrow(ConflictException);
        });

        it('should throw ConflictException if request already pending', async () => {
            const userId = BigInt(1);
            const dto = { reason: 'I want to sell products' };

            prisma.user.findUnique.mockResolvedValue({ role: Role.user });
            prisma.sellerRequest.findUnique.mockResolvedValue({
                id: BigInt(1),
                status: SellerRequestStatus.PENDING,
            });

            await expect(service.createRequest(userId, dto)).rejects.toThrow(ConflictException);
        });

        it('should update rejected request to pending', async () => {
            const userId = BigInt(1);
            const dto = { reason: 'New reason' };

            prisma.user.findUnique.mockResolvedValue({ role: Role.user });
            prisma.sellerRequest.findUnique.mockResolvedValue({
                id: BigInt(1),
                status: SellerRequestStatus.REJECTED,
            });

            const mockUpdated = {
                id: BigInt(1),
                user_id: userId,
                status: SellerRequestStatus.PENDING,
                reason: dto.reason,
                admin_notes: null,
                user: { username: 'user1', email: 'user1@test.com' },
            };

            prisma.sellerRequest.update.mockResolvedValue(mockUpdated);

            const result = await service.createRequest(userId, dto);

            expect(result.status).toBe(SellerRequestStatus.PENDING);
            expect(prisma.sellerRequest.update).toHaveBeenCalled();
        });
    });

    describe('getMyRequest', () => {
        it('should return user request', async () => {
            const userId = BigInt(1);
            const mockRequest = {
                id: BigInt(1),
                user_id: userId,
                status: SellerRequestStatus.PENDING,
                reason: 'Test reason',
                admin_notes: null,
                created_at: new Date(),
                updated_at: new Date(),
                reviewed_at: null,
                reviewed_by: null,
            };

            prisma.sellerRequest.findUnique.mockResolvedValue(mockRequest);

            const result = await service.getMyRequest(userId);

            expect(result).toBeDefined();
            expect(result?.status).toBe(SellerRequestStatus.PENDING);
        });

        it('should return null if no request found', async () => {
            const userId = BigInt(1);

            prisma.sellerRequest.findUnique.mockResolvedValue(null);

            const result = await service.getMyRequest(userId);

            expect(result).toBeNull();
        });
    });

    describe('getAllRequests', () => {
        it('should return all requests', async () => {
            const mockRequests = [
                {
                    id: BigInt(1),
                    user_id: BigInt(1),
                    status: SellerRequestStatus.PENDING,
                    reason: 'Test',
                    admin_notes: null,
                    created_at: new Date(),
                    updated_at: new Date(),
                    reviewed_at: null,
                    reviewed_by: null,
                    user: { username: 'user1', email: 'user1@test.com' },
                },
            ];

            prisma.sellerRequest.findMany.mockResolvedValue(mockRequests);

            const result = await service.getAllRequests();

            expect(result).toHaveLength(1);
            expect(result[0].status).toBe(SellerRequestStatus.PENDING);
        });

        it('should filter by status', async () => {
            prisma.sellerRequest.findMany.mockResolvedValue([]);

            await service.getAllRequests(SellerRequestStatus.APPROVED);

            expect(prisma.sellerRequest.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { status: SellerRequestStatus.APPROVED },
                })
            );
        });
    });

    describe('cancelRequest', () => {
        it('should cancel a pending request', async () => {
            const userId = BigInt(1);
            const mockRequest = {
                id: BigInt(1),
                user_id: userId,
                status: SellerRequestStatus.PENDING,
            };

            prisma.sellerRequest.findUnique.mockResolvedValue(mockRequest);
            prisma.sellerRequest.delete.mockResolvedValue(mockRequest);

            await service.cancelRequest(userId);

            expect(prisma.sellerRequest.delete).toHaveBeenCalled();
        });

        it('should throw NotFoundException if request not found', async () => {
            const userId = BigInt(1);

            prisma.sellerRequest.findUnique.mockResolvedValue(null);

            await expect(service.cancelRequest(userId)).rejects.toThrow(NotFoundException);
        });

        it('should throw ConflictException if request is not pending', async () => {
            const userId = BigInt(1);
            const mockRequest = {
                id: BigInt(1),
                user_id: userId,
                status: SellerRequestStatus.APPROVED,
            };

            prisma.sellerRequest.findUnique.mockResolvedValue(mockRequest);

            await expect(service.cancelRequest(userId)).rejects.toThrow(ConflictException);
        });
    });

    describe('reviewRequest', () => {
        it('should approve a request and update user role', async () => {
            const requestId = BigInt(1);
            const adminId = BigInt(2);
            const dto = {
                status: SellerRequestStatus.APPROVED,
                admin_notes: 'Approved'
            };

            const mockAdmin = {
                id_user: adminId,
                role: Role.admin,
            };

            const mockRequest = {
                id: requestId,
                user_id: BigInt(1),
                status: SellerRequestStatus.PENDING,
                user: { id_user: BigInt(1), username: 'user1', email: 'user1@test.com' },
            };

            prisma.user.findUnique.mockResolvedValue(mockAdmin);
            prisma.sellerRequest.findUnique.mockResolvedValue(mockRequest);

            const mockUpdatedRequest = {
                ...mockRequest,
                status: SellerRequestStatus.APPROVED,
                admin_notes: dto.admin_notes,
                reviewed_by: adminId,
                reviewed_at: new Date(),
            };

            prisma.sellerRequest.update.mockResolvedValue(mockUpdatedRequest);
            prisma.user.update.mockResolvedValue({ role: Role.seller });

            const result = await service.reviewRequest(requestId, adminId, dto);

            expect(result.status).toBe(SellerRequestStatus.APPROVED);
        });

        it('should reject a request without updating user role', async () => {
            const requestId = BigInt(1);
            const adminId = BigInt(2);
            const dto = {
                status: SellerRequestStatus.REJECTED,
                admin_notes: 'Rejected'
            };

            const mockAdmin = {
                id_user: adminId,
                role: Role.admin,
            };

            const mockRequest = {
                id: requestId,
                user_id: BigInt(1),
                status: SellerRequestStatus.PENDING,
                user: { id_user: BigInt(1), username: 'user1', email: 'user1@test.com' },
            };

            prisma.user.findUnique.mockResolvedValue(mockAdmin);
            prisma.sellerRequest.findUnique.mockResolvedValue(mockRequest);

            const mockUpdatedRequest = {
                ...mockRequest,
                status: SellerRequestStatus.REJECTED,
                admin_notes: dto.admin_notes,
                reviewed_by: adminId,
                reviewed_at: new Date(),
            };

            prisma.sellerRequest.update.mockResolvedValue(mockUpdatedRequest);

            const result = await service.reviewRequest(requestId, adminId, dto);

            expect(result.status).toBe(SellerRequestStatus.REJECTED);
        });

        it('should throw NotFoundException if request not found', async () => {
            const requestId = BigInt(1);
            const adminId = BigInt(2);
            const dto = { status: SellerRequestStatus.APPROVED };

            prisma.user.findUnique.mockResolvedValue({ role: Role.admin });
            prisma.sellerRequest.findUnique.mockResolvedValue(null);

            await expect(service.reviewRequest(requestId, adminId, dto)).rejects.toThrow(
                NotFoundException
            );
        });

        it('should throw ConflictException if request already reviewed', async () => {
            const requestId = BigInt(1);
            const adminId = BigInt(2);
            const dto = { status: SellerRequestStatus.APPROVED };

            const mockRequest = {
                id: requestId,
                status: SellerRequestStatus.APPROVED,
            };

            prisma.user.findUnique.mockResolvedValue({ role: Role.admin });
            prisma.sellerRequest.findUnique.mockResolvedValue(mockRequest);

            await expect(service.reviewRequest(requestId, adminId, dto)).rejects.toThrow(
                ConflictException
            );
        });
    });

    describe('getRequestById', () => {
        it('should return request by ID', async () => {
            const requestId = BigInt(1);
            const mockRequest = {
                id: requestId,
                user_id: BigInt(1),
                status: SellerRequestStatus.PENDING,
                reason: 'Test',
                user: { username: 'user1', email: 'user1@test.com' },
            };

            prisma.sellerRequest.findUnique.mockResolvedValue(mockRequest);

            const result = await service.getRequestById(requestId);

            expect(result.id).toBe(requestId.toString());
        });

        it('should throw NotFoundException if request not found', async () => {
            const requestId = BigInt(999);

            prisma.sellerRequest.findUnique.mockResolvedValue(null);

            await expect(service.getRequestById(requestId)).rejects.toThrow(NotFoundException);
        });
    });
});
