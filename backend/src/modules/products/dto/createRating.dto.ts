import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class CreateRatingDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;
}

export class RatingResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  rating: number;

  @ApiProperty()
  created_at: Date;

  @ApiProperty()
  user: {
    username: string;
  };
}

export class AverageRatingDto {
  @ApiProperty({ example: 4.5 })
  average: number;

  @ApiProperty({ example: 10 })
  total: number;
}