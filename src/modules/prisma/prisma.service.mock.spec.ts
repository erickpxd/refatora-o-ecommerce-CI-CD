import { PrismaServiceMock } from './prisma.service.mock';

describe('PrismaServiceMock', () => {
    let mock: PrismaServiceMock;

    beforeEach(() => {
        mock = new PrismaServiceMock();
    });

    it('should be defined', () => {
        expect(mock).toBeDefined();
    });

    describe('user operations', () => {
        it('should have user.findMany', () => {
            expect(mock.user.findMany).toBeDefined();
        });

        it('should have user.findUnique', () => {
            expect(mock.user.findUnique).toBeDefined();
        });

        it('should have user.create', () => {
            expect(mock.user.create).toBeDefined();
        });

        it('should have user.update', () => {
            expect(mock.user.update).toBeDefined();
        });

        it('should have user.delete', () => {
            expect(mock.user.delete).toBeDefined();
        });
    });

    describe('product operations', () => {
        it('should have product.findMany', () => {
            expect(mock.product.findMany).toBeDefined();
        });

        it('should have product.create', () => {
            expect(mock.product.create).toBeDefined();
        });
    });

    describe('comment operations', () => {
        it('should have comment.findMany', () => {
            expect(mock.comment.findMany).toBeDefined();
        });

        it('should have comment.create', () => {
            expect(mock.comment.create).toBeDefined();
        });
    });

    describe('rating operations', () => {
        it('should have rating.findMany', () => {
            expect(mock.rating.findMany).toBeDefined();
        });

        it('should have rating.create', () => {
            expect(mock.rating.create).toBeDefined();
        });
    });

    describe('message operations', () => {
        it('should have message.findMany', () => {
            expect(mock.message.findMany).toBeDefined();
        });

        it('should have message.create', () => {
            expect(mock.message.create).toBeDefined();
        });
    });

    describe('sale operations', () => {
        it('should have sale.findMany', () => {
            expect(mock.sale.findMany).toBeDefined();
        });

        it('should have sale.create', () => {
            expect(mock.sale.create).toBeDefined();
        });
    });

    describe('sellerRequest operations', () => {
        it('should have sellerRequest.findMany', () => {
            expect(mock.sellerRequest.findMany).toBeDefined();
        });

        it('should have sellerRequest.create', () => {
            expect(mock.sellerRequest.create).toBeDefined();
        });
    });

    describe('connection operations', () => {
        it('should have $connect', () => {
            expect(mock.$connect).toBeDefined();
        });

        it('should have $disconnect', () => {
            expect(mock.$disconnect).toBeDefined();
        });
    });
});
