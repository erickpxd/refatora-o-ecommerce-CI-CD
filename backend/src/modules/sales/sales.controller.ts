import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    Put,
    Req,
} from '@nestjs/common';
import type { Request } from 'express';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { UserPayload } from '../auth/auth.service';
import { CreateSaleDto } from './dto/createSale.dto';
import { SaleResponseDto } from './dto/saleResponse.dto';
import { SalesService } from './sales.service';

@ApiTags('Sales')
@ApiBearerAuth('JWT-auth')
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post('purchase')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Criar uma nova compra (status PENDING)',
    description:
      'Cria uma nova compra com status PENDING. O vendedor precisará aprovar a compra.',
  })
  @ApiResponse({
    status: 201,
    description: 'Compra criada com sucesso',
    type: SaleResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos ou estoque insuficiente',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  @ApiResponse({
    status: 404,
    description: 'Produto não encontrado',
  })
  async createPurchase(
    @Req() req: Request,
    @Body() createSaleDto: CreateSaleDto,
  ): Promise<SaleResponseDto> {
    const user = req['user'] as UserPayload;
    return this.salesService.createSale(createSaleDto, BigInt(user.sub));
  }

  @Get('my-purchases')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Listar minhas compras',
    description: 'Retorna todas as compras feitas pelo usuário autenticado.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de compras',
    type: [SaleResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  async getMyPurchases(@Req() req: Request): Promise<SaleResponseDto[]> {
    const user = req['user'] as UserPayload;
    return this.salesService.getMySales(BigInt(user.sub));
  }

  @Get('my-sales')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Listar minhas vendas',
    description:
      'Retorna todas as vendas onde o usuário autenticado é o vendedor.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de vendas',
    type: [SaleResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  async getMySales(@Req() req: Request): Promise<SaleResponseDto[]> {
    const user = req['user'] as UserPayload;
    return this.salesService.getMySellerSales(BigInt(user.sub));
  }

  @Put(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Aprovar uma compra (apenas vendedor)',
    description:
      'Aprova uma compra pendente. Apenas o vendedor pode aprovar. Ao aprovar, o estoque é reduzido.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'ID da venda',
  })
  @ApiResponse({
    status: 200,
    description: 'Compra aprovada com sucesso',
    type: SaleResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Compra já foi processada ou estoque insuficiente',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  @ApiResponse({
    status: 403,
    description: 'Apenas o vendedor pode aprovar esta compra',
  })
  @ApiResponse({
    status: 404,
    description: 'Venda não encontrada',
  })
  async approveSale(
    @Param('id') id: string,
    @Req() req: Request,
  ): Promise<SaleResponseDto> {
    const user = req['user'] as UserPayload;
    return this.salesService.approveSale(BigInt(id), BigInt(user.sub));
  }

  @Put(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rejeitar uma compra (apenas vendedor)',
    description:
      'Rejeita uma compra pendente. Apenas o vendedor pode rejeitar.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'ID da venda',
  })
  @ApiResponse({
    status: 200,
    description: 'Compra rejeitada com sucesso',
    type: SaleResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Compra já foi processada',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  @ApiResponse({
    status: 403,
    description: 'Apenas o vendedor pode rejeitar esta compra',
  })
  @ApiResponse({
    status: 404,
    description: 'Venda não encontrada',
  })
  async rejectSale(
    @Param('id') id: string,
    @Req() req: Request,
  ): Promise<SaleResponseDto> {
    const user = req['user'] as UserPayload;
    return this.salesService.rejectSale(BigInt(id), BigInt(user.sub));
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Obter detalhes de uma venda',
    description:
      'Retorna os detalhes de uma venda específica. Apenas o comprador ou vendedor podem visualizar.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'ID da venda',
  })
  @ApiResponse({
    status: 200,
    description: 'Detalhes da venda',
    type: SaleResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  @ApiResponse({
    status: 403,
    description: 'Você não tem permissão para visualizar esta venda',
  })
  @ApiResponse({
    status: 404,
    description: 'Venda não encontrada',
  })
  async getSaleById(
    @Param('id') id: string,
    @Req() req: Request,
  ): Promise<SaleResponseDto> {
    const user = req['user'] as UserPayload;
    return this.salesService.getSaleById(BigInt(id), BigInt(user.sub));
  }
}
