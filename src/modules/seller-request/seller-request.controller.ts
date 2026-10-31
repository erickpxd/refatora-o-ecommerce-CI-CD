import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseIntPipe,
    Post,
    Put,
    Query,
    Req
} from '@nestjs/common';
import type { Request } from 'express';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiResponse,
    ApiTags
} from '@nestjs/swagger';
import { Role, SellerRequestStatus } from '@prisma/client';
import { Roles } from 'src/decorators/roles';
import { UserPayload } from '../auth/auth.service';
import {
    CreateSellerRequestDto,
    ReviewSellerRequestDto,
    SellerRequestResponseDto
} from './dto/seller-request.dto';
import { SellerRequestService } from './seller-request.service';

@ApiTags('Seller Requests')
@ApiBearerAuth('JWT-auth')
@Controller('seller-requests')
export class SellerRequestController {
  constructor(private readonly sellerRequestService: SellerRequestService) {}

  // ==================== ROTAS PARA USUÁRIOS ====================

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create a seller permission request (User only)',
    description: 'Regular users can request to become sellers by providing a justification'
  })
  @ApiResponse({
    status: 201,
    description: 'Request created successfully',
    type: SellerRequestResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 409,
    description: 'User already has a pending request or is already a seller',
  })
  async createRequest(
    @Req() req: Request,
    @Body() createDto: CreateSellerRequestDto
  ): Promise<SellerRequestResponseDto> {
    const user = req['user'] as UserPayload;
    return this.sellerRequestService.createRequest(BigInt(user.sub), createDto);
  }

  @Get('my-request')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get my seller request status',
    description: 'Users can check their own seller request status'
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the user request or null if not found',
    type: SellerRequestResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getMyRequest(
    @Req() req: Request
  ): Promise<SellerRequestResponseDto | null> {
    const user = req['user'] as UserPayload;
    return this.sellerRequestService.getMyRequest(BigInt(user.sub));
  }

  @Delete('my-request')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ 
    summary: 'Cancel my pending seller request',
    description: 'Users can cancel their own pending requests'
  })
  @ApiResponse({
    status: 204,
    description: 'Request cancelled successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 404,
    description: 'Request not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Only pending requests can be cancelled',
  })
  async cancelMyRequest(@Req() req: Request): Promise<void> {
    const user = req['user'] as UserPayload;
    await this.sellerRequestService.cancelRequest(BigInt(user.sub));
  }

  // ==================== ROTAS PARA ADMINS ====================

  @Roles(Role.admin)
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'List all seller requests (Admin only)',
    description: 'Admins can view all seller permission requests with optional status filter'
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    enum: SellerRequestStatus,
    description: 'Filter by request status'
  })
  @ApiResponse({
    status: 200,
    description: 'Returns list of seller requests',
    type: [SellerRequestResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  async getAllRequests(
    @Query('status') status?: SellerRequestStatus
  ): Promise<SellerRequestResponseDto[]> {
    return this.sellerRequestService.getAllRequests(status);
  }

  @Roles(Role.admin)
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get a specific seller request by ID (Admin only)',
    description: 'Admins can view details of any seller request'
  })
  @ApiParam({ 
    name: 'id', 
    type: 'number', 
    description: 'Request ID' 
  })
  @ApiResponse({
    status: 200,
    description: 'Returns request details',
    type: SellerRequestResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  @ApiResponse({
    status: 404,
    description: 'Request not found',
  })
  async getRequestById(
    @Param('id', ParseIntPipe) id: number
  ): Promise<SellerRequestResponseDto> {
    return this.sellerRequestService.getRequestById(BigInt(id));
  }

  @Roles(Role.admin)
  @Put(':id/review')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Review a seller request - Approve or Reject (Admin only)',
    description: 'Admins can approve or reject pending seller requests. Approving automatically upgrades user to seller role.'
  })
  @ApiParam({ 
    name: 'id', 
    type: 'number', 
    description: 'Request ID' 
  })
  @ApiResponse({
    status: 200,
    description: 'Request reviewed successfully',
    type: SellerRequestResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  @ApiResponse({
    status: 404,
    description: 'Request not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Request has already been reviewed',
  })
  async reviewRequest(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
    @Body() reviewDto: ReviewSellerRequestDto
  ): Promise<SellerRequestResponseDto> {
    const admin = req['user'] as UserPayload;
    return this.sellerRequestService.reviewRequest(
      BigInt(id),
      BigInt(admin.sub),
      reviewDto
    );
  }
}
