import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class ProductPurchaseDto {
  @ApiProperty({
    description: 'ID do produto',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  productId: number;

  @ApiProperty({
    description: 'Quantidade do produto',
    example: 2,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CreateSaleDto {
  @ApiProperty({
    description: 'Lista de produtos a serem comprados',
    type: [ProductPurchaseDto],
    example: [
      { productId: 1, quantity: 2 },
      { productId: 3, quantity: 1 }
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsNotEmpty()
  products: ProductPurchaseDto[];
}
