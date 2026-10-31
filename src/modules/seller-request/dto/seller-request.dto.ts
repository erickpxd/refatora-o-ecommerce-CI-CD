import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { SellerRequestStatus } from '@prisma/client';

// DTO para criar uma solicitação
export class CreateSellerRequestDto {
  @ApiProperty({
    description: 'Reason/justification for becoming a seller',
    example: 'I want to sell handmade crafts and support local artisans',
    minLength: 20,
    maxLength: 500
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(20, { message: 'Reason must be at least 20 characters' })
  @MaxLength(500, { message: 'Reason must not exceed 500 characters' })
  reason: string;
}

// DTO para resposta de solicitação
export class SellerRequestResponseDto {
  @ApiProperty({
    description: 'Request ID',
    example: '1'
  })
  id: string;

  @ApiProperty({
    description: 'User ID',
    example: '123'
  })
  user_id: string;

  @ApiProperty({
    description: 'Request status',
    enum: SellerRequestStatus,
    example: SellerRequestStatus.PENDING
  })
  status: SellerRequestStatus;

  @ApiProperty({
    description: 'User reason for request',
    example: 'I want to sell handmade crafts'
  })
  reason: string;

  @ApiProperty({
    description: 'Admin notes (visible when reviewed)',
    example: 'Approved - Good justification',
    required: false
  })
  admin_notes?: string;

  @ApiProperty({
    description: 'Request creation date',
    example: '2025-01-15T10:30:00Z'
  })
  created_at: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-01-15T10:30:00Z'
  })
  updated_at: Date;

  @ApiProperty({
    description: 'Review date',
    example: '2025-01-16T14:20:00Z',
    required: false
  })
  reviewed_at?: Date;

  @ApiProperty({
    description: 'Admin who reviewed',
    example: '5',
    required: false
  })
  reviewed_by?: string;

  @ApiProperty({
    description: 'User information',
    example: {
      username: 'john_doe',
      email: 'john@example.com'
    }
  })
  user?: {
    username: string;
    email: string;
  };
}

// DTO para admin revisar solicitação
export class ReviewSellerRequestDto {
  @ApiProperty({
    description: 'Decision on the request',
    enum: [SellerRequestStatus.APPROVED, SellerRequestStatus.REJECTED],
    example: SellerRequestStatus.APPROVED
  })
  @IsEnum([SellerRequestStatus.APPROVED, SellerRequestStatus.REJECTED])
  @IsNotEmpty()
  status: SellerRequestStatus

  @ApiProperty({
    description: 'Admin notes explaining the decision',
    example: 'Approved - User has good reputation',
    required: false,
    maxLength: 500
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  admin_notes?: string;
}

// DTO para filtros de listagem
export class SellerRequestFilterDto {
  @ApiProperty({
    description: 'Filter by status',
    enum: SellerRequestStatus,
    required: false,
    example: SellerRequestStatus.PENDING
  })
  @IsEnum(SellerRequestStatus)
  @IsOptional()
  status?: SellerRequestStatus;
}