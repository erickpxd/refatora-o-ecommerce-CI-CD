import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsNumber, IsString } from "class-validator";
import { Category } from "@prisma/client";

export class ProductGetDto {
  @ApiProperty({
    description: 'Product ID',
    example: '1',
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Product name',
    example: 'Smartphone XYZ',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Product description',
    example: 'High-end smartphone with 128GB storage',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Product price in dollars',
    example: 599.99,
  })
  @IsNumber()
  price: number;

  @ApiProperty({
    description: 'Product quantity in stock',
    example: 50,
  })
  @IsNumber()
  amount: number;

  @ApiProperty({
    description: 'Product category',
    enum: Category,
    example: Category.ELECTRONICS,
  })
  @IsEnum(Category)
  category: Category;

  @ApiProperty({
    description: 'Product rating (0-5)',
    example: 4,
  })
  @IsNumber()
  avaliation: number;

  @ApiProperty({
    description: 'Image URL for the product',
    example: 'https://example.com/images/product-1.jpg',
    required: false,
  })
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Preço anterior em reais, quando houver oferta' })
  originalPrice?: number;

  @ApiPropertyOptional({ description: 'Nome público do vendedor' })
  sellerName?: string;
}
