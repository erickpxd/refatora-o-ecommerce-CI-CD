import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
    let service: PrismaService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [PrismaService],
        }).compile();

        service = module.get<PrismaService>(PrismaService);
    });

    afterEach(async () => {
        // Cleanup - disconnect if connected
        try {
            await service.$disconnect();
        } catch {
            // Ignore disconnection errors in tests
        }
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should have $connect method', () => {
        expect(service.$connect).toBeDefined();
    });

    it('should have $disconnect method', () => {
        expect(service.$disconnect).toBeDefined();
    });

    describe('onModuleInit', () => {
        it('should call $connect on module init', async () => {
            const connectSpy = jest.spyOn(service, '$connect').mockResolvedValue();

            await service.onModuleInit();

            expect(connectSpy).toHaveBeenCalled();
        });
    });

    describe('onModuleDestroy', () => {
        it('should call $disconnect on module destroy', async () => {
            const disconnectSpy = jest.spyOn(service, '$disconnect').mockResolvedValue();

            await service.onModuleDestroy();

            expect(disconnectSpy).toHaveBeenCalled();
        });
    });
});
