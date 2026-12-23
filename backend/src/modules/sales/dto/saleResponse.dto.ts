import { ApiProperty } from '@nestjs/swagger';
import { SaleStatus } from '@prisma/client';

export class ProductInSaleDto {
  @ApiProperty({
    description: 'ID do produto',
    example: 1,
  })
  productId: string;

  @ApiProperty({
    description: 'Nome do produto',
    example: 'Notebook Dell',
  })
  productName: string;

  @ApiProperty({
    description: 'Preço do produto',
    example: 2500,
  })
  productPrice: number;

  @ApiProperty({
    description: 'Quantidade do produto',
    example: 2,
  })
  quantity: number;
}

export class SaleResponseDto {
  @ApiProperty({
    description: 'ID da venda',
    example: '1',
  })
  id: string;

  @ApiProperty({
    description: 'ID do comprador',
    example: '1',
  })
  buyerId: string;

  @ApiProperty({
    description: 'Nome do comprador',
    example: 'João Silva',
  })
  buyerName: string;

  @ApiProperty({
    description: 'ID do vendedor',
    example: '2',
  })
  sellerId: string;

  @ApiProperty({
    description: 'Nome do vendedor',
    example: 'Maria Santos',
  })
  sellerName: string;

  @ApiProperty({
    description: 'Status da venda',
    enum: SaleStatus,
    example: SaleStatus.PENDING,
  })
  status: SaleStatus;

  @ApiProperty({
    description: 'Avaliação da venda',
    example: 5,
  })
  avaliation: number;

  @ApiProperty({
    description: 'Produtos da venda',
    type: [ProductInSaleDto],
  })
  products: ProductInSaleDto[];

  @ApiProperty({
    description: 'Data de criação',
    example: '2025-11-27T08:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data de atualização',
    example: '2025-11-27T08:00:00.000Z',
  })
  updatedAt: Date;
}
