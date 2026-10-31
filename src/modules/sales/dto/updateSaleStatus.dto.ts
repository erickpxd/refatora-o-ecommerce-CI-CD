import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { SaleStatus } from '@prisma/client';

export class UpdateSaleStatusDto {
  @ApiProperty({
    description: 'Novo status da venda',
    enum: SaleStatus,
    example: SaleStatus.APPROVED,
  })
  @IsEnum(SaleStatus)
  @IsNotEmpty()
  status: SaleStatus;
}
