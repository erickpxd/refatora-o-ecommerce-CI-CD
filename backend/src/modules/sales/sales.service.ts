import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SaleStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/createSale.dto';
import { SaleResponseDto } from './dto/saleResponse.dto';

@Injectable()
export class SalesService {
  constructor(private readonly prisma: PrismaService) { }

  async createSale(
    createSaleDto: CreateSaleDto,
    buyerId: bigint,
  ): Promise<SaleResponseDto> {
    // Verificar se todos os produtos existem e têm estoque suficiente
    const productIds = createSaleDto.products.map((p) => BigInt(p.productId));
    const products = await this.prisma.product.findMany({
      where: {
        id: { in: productIds },
        deleted_at: null,
      },
      include: {
        user: {
          select: {
            id_user: true,
            username: true,
          },
        },
      },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundException('Um ou mais produtos não foram encontrados');
    }

    // Verificar estoque
    for (const productDto of createSaleDto.products) {
      const product = products.find((p) => p.id === BigInt(productDto.productId));
      if (product && product.amount < productDto.quantity) {
        throw new BadRequestException(
          `Estoque insuficiente para o produto: ${product.name}`,
        );
      }
    }

    // Verificar se o comprador não está comprando seus próprios produtos
    const sellerIds = [...new Set(products.map((p) => p.user_id_user))];
    if (sellerIds.length > 1) {
      throw new BadRequestException(
        'Não é possível comprar produtos de vendedores diferentes na mesma compra',
      );
    }

    const sellerId = sellerIds[0];
    if (sellerId === undefined) {
      throw new BadRequestException('Vendedor não encontrado');
    }
    if (sellerId === buyerId) {
      throw new BadRequestException(
        'Você não pode comprar seus próprios produtos',
      );
    }

    // Criar a venda e já debitar estoque
    const sale = await this.prisma.$transaction(async (tx: any) => {
      // Debita estoque de cada produto
      for (const productDto of createSaleDto.products) {
        await tx.product.update({
          where: { id: BigInt(productDto.productId) },
          data: {
            amount: {
              decrement: productDto.quantity,
            },
          },
        });
      }

      // Cria venda como aprovada (estoque já debitado)
      return tx.sale.create({
        data: {
          user_id_user: buyerId,
          seller_id_user: sellerId as bigint,
          avaliation: 0,
          status: SaleStatus.APPROVED,
          products: {
            create: createSaleDto.products.map((p) => ({
              products_id: BigInt(p.productId),
              quantity: p.quantity,
            })),
          },
        },

        include: {
          buyer: {
            select: {
              id_user: true,
              username: true,
            },
          },
          seller: {
            select: {
              id_user: true,
              username: true,
            },
          },
          products: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  amount: true,
                },
              },
            },
          },
        },
      });
    });

    return this.formatSaleResponse(sale);
  }

  async approveSale(saleId: bigint, sellerId: bigint): Promise<SaleResponseDto> {
    const sale = await this.prisma.sale.findUnique({
      where: { id: saleId },
      include: {
        buyer: {
          select: {
            id_user: true,
            username: true,
          },
        },
        seller: {
          select: {
            id_user: true,
            username: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                amount: true,
              },
            },
          },
        },
      },
    });

    if (!sale) {
      throw new NotFoundException('Venda não encontrada');
    }

    if (sale.seller_id_user !== sellerId) {
      throw new ForbiddenException(
        'Apenas o vendedor pode aprovar esta venda',
      );
    }

    if (sale.status !== SaleStatus.PENDING) {
      throw new BadRequestException(
        `Esta venda já foi ${sale.status === SaleStatus.APPROVED ? 'aprovada' : 'rejeitada'}`,
      );
    }

    // Verificar estoque novamente antes de aprovar
    for (const saleProduct of sale.products) {
      if (saleProduct.product.amount < saleProduct.quantity) {
        throw new BadRequestException(
          `Estoque insuficiente para o produto: ${saleProduct.product.name}`,
        );
      }
    }

    // Atualizar status e reduzir estoque
    const updatedSale = await this.prisma.$transaction(async (tx: any) => {
      // Atualizar status da venda
      const updated = await tx.sale.update({
        where: { id: saleId },
        data: { status: SaleStatus.APPROVED },
        include: {
          buyer: {
            select: {
              id_user: true,
              username: true,
            },
          },
          seller: {
            select: {
              id_user: true,
              username: true,
            },
          },
          products: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                },
              },
            },
          },
        },
      });

      // Reduzir estoque dos produtos
      for (const saleProduct of sale.products) {
        await tx.product.update({
          where: { id: saleProduct.product.id },
          data: {
            amount: {
              decrement: saleProduct.quantity,
            },
          },
        });
      }

      return updated;
    });

    return this.formatSaleResponse(updatedSale);
  }

  async rejectSale(saleId: bigint, sellerId: bigint): Promise<SaleResponseDto> {
    const sale = await this.prisma.sale.findUnique({
      where: { id: saleId },
      include: {
        buyer: {
          select: {
            id_user: true,
            username: true,
          },
        },
        seller: {
          select: {
            id_user: true,
            username: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    if (!sale) {
      throw new NotFoundException('Venda não encontrada');
    }

    if (sale.seller_id_user !== sellerId) {
      throw new ForbiddenException(
        'Apenas o vendedor pode rejeitar esta venda',
      );
    }

    if (sale.status !== SaleStatus.PENDING) {
      throw new BadRequestException(
        `Esta venda já foi ${sale.status === SaleStatus.APPROVED ? 'aprovada' : 'rejeitada'}`,
      );
    }

    const updatedSale = await this.prisma.sale.update({
      where: { id: saleId },
      data: { status: SaleStatus.REJECTED },
      include: {
        buyer: {
          select: {
            id_user: true,
            username: true,
          },
        },
        seller: {
          select: {
            id_user: true,
            username: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    return this.formatSaleResponse(updatedSale);
  }

  async getMySales(userId: bigint): Promise<SaleResponseDto[]> {
    const sales = await this.prisma.sale.findMany({
      where: {
        user_id_user: userId,
        deleted_at: null,
      },
      include: {
        buyer: {
          select: {
            id_user: true,
            username: true,
          },
        },
        seller: {
          select: {
            id_user: true,
            username: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return sales.map((sale) => this.formatSaleResponse(sale));
  }

  async getMySellerSales(sellerId: bigint): Promise<SaleResponseDto[]> {
    const sales = await this.prisma.sale.findMany({
      where: {
        seller_id_user: sellerId,
        deleted_at: null,
      },
      include: {
        buyer: {
          select: {
            id_user: true,
            username: true,
          },
        },
        seller: {
          select: {
            id_user: true,
            username: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return sales.map((sale) => this.formatSaleResponse(sale));
  }

  async getSaleById(saleId: bigint, userId: bigint): Promise<SaleResponseDto> {
    const sale = await this.prisma.sale.findUnique({
      where: { id: saleId },
      include: {
        buyer: {
          select: {
            id_user: true,
            username: true,
          },
        },
        seller: {
          select: {
            id_user: true,
            username: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    if (!sale) {
      throw new NotFoundException('Venda não encontrada');
    }

    // Verificar se o usuário é o comprador ou vendedor
    if (sale.user_id_user !== userId && sale.seller_id_user !== userId) {
      throw new ForbiddenException(
        'Você não tem permissão para visualizar esta venda',
      );
    }

    return this.formatSaleResponse(sale);
  }

  private formatSaleResponse(sale: any): SaleResponseDto {
    return {
      id: sale.id.toString(),
      buyerId: sale.buyer.id_user.toString(),
      buyerName: sale.buyer.username,
      sellerId: sale.seller.id_user.toString(),
      sellerName: sale.seller.username,
      status: sale.status,
      avaliation: sale.avaliation,
      products: sale.products.map((sp: any) => ({
        productId: sp.product.id.toString(),
        productName: sp.product.name,
        productPrice: sp.product.price,
        quantity: sp.quantity,
      })),
      createdAt: sale.created_at,
      updatedAt: sale.updated_at,
    };
  }
}
