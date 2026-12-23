import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNumber, IsString } from "class-validator";
import { Category } from "@prisma/client";

export class ProductCreationDto {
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
    description: 'Product price in dollars (will be converted to cents)',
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
    description: 'Public URL for the product image',
    example: 'https://example.com/images/product-1.jpg',
  })
  @IsString()
  imageUrl: string;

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
}
