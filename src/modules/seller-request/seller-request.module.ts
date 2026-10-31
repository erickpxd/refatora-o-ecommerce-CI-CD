import { Module } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { SellerRequestController } from './seller-request.controller';
import { SellerRequestService } from './seller-request.service';

@Module({
  controllers: [SellerRequestController],
  providers: [
    SellerRequestService,
    {
      provide: PrismaClient,
      useValue: new PrismaClient(),
    },
  ],
  exports: [SellerRequestService],
})
export class SellerRequestModule {}