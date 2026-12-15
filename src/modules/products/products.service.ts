import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Category, Prisma, PrismaClient, type Product } from '@prisma/client';
import { CommentResponseDto, CreateCommentDto } from './dto/createComment.dto';
import { AverageRatingDto, CreateRatingDto, RatingResponseDto } from './dto/createRating.dto';
import { ProductCreationDto } from './dto/productCreation.dto';
import { ProductGetDto } from './dto/ProductGet.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaClient) { }

  private mapProduct(product: Product & { user?: { username: string } }): ProductGetDto {
    return {
      id: product.id.toString(),
      name: product.name,
      description: product.description,
      price: product.price / 100,
      amount: product.amount,
      category: product.category,
      avaliation: product.avaliation,
      imageUrl: product.image_url ?? undefined,
      ...(product.original_price && product.original_price > product.price ? { originalPrice: product.original_price / 100 } : {}),
      ...(product.user ? { sellerName: product.user.username } : {}),
    };
  }

  async create(createProductDto: ProductCreationDto, user_email: string): Promise<ProductGetDto> {
    const userId = await this.prisma.user.findFirst({ where: { email: user_email } });
    if (!userId) {
      throw new NotFoundException(`User with email ${user_email} not found`);
    }

    const { imageUrl, ...rest } = createProductDto;
    const normalizedPrice = Math.round(rest.price * 100);

    const product = await this.prisma.product.create({
      data: {
        ...rest,
        price: normalizedPrice,
        image_url: imageUrl,
        user_id_user: userId.id_user,
      },
    });

    return this.mapProduct(product);
  }

  async findAll(
    category?: Category,
    search?: string,
    sortBy?: string,
    sortOrder: "asc" | "desc" = "asc",
    priceMin?: number,
    priceMax?: number,
    page: number = 1,
    pageSize: number = 10
  ): Promise<ProductGetDto[]> {
    const where: Prisma.ProductWhereInput = { deleted_at: null };

    if (category) {
      where.category = category;
    }

    if (search) {
      const match: Prisma.StringFilter = { contains: search };
      if (/^postgres(?:ql)?:/.test(process.env.DATABASE_URL ?? '')) match.mode = 'insensitive';
      where.OR = [
        { name: match },
        { description: match },
      ];
    }

    if (priceMin !== undefined || priceMax !== undefined) {
      where.price = {
        ...(priceMin !== undefined ? { gte: Math.round(Number(priceMin) * 100) } : {}),
        ...(priceMax !== undefined ? { lte: Math.round(Number(priceMax) * 100) } : {}),
      };
    }

    if (sortBy === 'offers') {
      where.original_price = { gt: this.prisma.product.fields.price };
    }

    const allowedSortFields = ['price', 'avaliation', 'created_at'];
    const normalizedSortBy = sortBy && allowedSortFields.includes(sortBy) ? sortBy : undefined;
    const orderBy: Prisma.ProductOrderByWithRelationInput[] = normalizedSortBy
      ? [{ [normalizedSortBy]: sortOrder }, { id: sortOrder }]
      : [{ id: 'asc' }];

    const currentPage = Math.max(1, Math.floor(Number(page)) || 1);
    const currentPageSize = Math.min(100, Math.max(1, Math.floor(Number(pageSize)) || 10));
    const skip = (currentPage - 1) * currentPageSize;
    const take = currentPageSize;

    const products = await this.prisma.product.findMany({
      where,
      orderBy,
      skip,
      take,
      include: {
        user: {
          select: {
            username: true,
            email: true,
          },
        },
      },
    });

    return products.map((product) => this.mapProduct(product));
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id, deleted_at: null },
      include: {
        user: {
          select: {
            username: true,
            email: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                username: true,
              },
            },
          },
          orderBy: {
            created_at: 'desc',
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return {
      ...this.mapProduct(product),
      user: product.user,
      comments: product.comments.map((comment) => ({
        id: comment.id.toString(),
        comment: comment.comment,
        created_at: comment.created_at,
        user: comment.user,
      })),
    };
  }

  async update(id: number, updateProductDto: Partial<ProductCreationDto>, userId: number, role: string) {
    const product = await this.prisma.product.findUnique({
      where: { id, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    if (role !== 'admin' && product.user_id_user.toString() !== userId.toString()) {
      throw new ForbiddenException('You are not authorized to update this product');
    }

    const { imageUrl, price, ...rest } = updateProductDto;
    const normalizedPrice = price !== undefined ? Math.round(Number(price) * 100) : undefined;

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        ...rest,
        ...(normalizedPrice !== undefined ? { price: normalizedPrice } : {}),
        ...(imageUrl !== undefined ? { image_url: imageUrl } : {}),
      },
    });

    return this.mapProduct(updated);
  }

  async remove(id: number, userId: number, role: string) {
    const product = await this.prisma.product.findUnique({
      where: { id, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    if (role !== 'admin' && product.user_id_user.toString() !== userId.toString()) {
      throw new ForbiddenException('You are not authorized to delete this product');
    }

    const removed = await this.prisma.product.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });

    return this.mapProduct(removed);
  }

  async findProductsByUser(userId: number) {
    const products = await this.prisma.product.findMany({
      where: {
        user_id_user: BigInt(userId),
        deleted_at: null,
      },
    });

    return products.map((product) => this.mapProduct(product));
  }

  async createComment(productId: bigint, userId: bigint, createCommentDto: CreateCommentDto): Promise<CommentResponseDto> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    const comment = await this.prisma.comment.create({
      data: {
        comment: createCommentDto.content,
        products_id: productId,
        user_id_user: userId,
      },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    return {
      id: comment.id.toString(),
      content: comment.comment,
      created_at: comment.created_at,
      user: comment.user,
    };
  }

  async createRating(productId: bigint, userId: bigint, createRatingDto: CreateRatingDto): Promise<RatingResponseDto> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    // Verifica se o usuário já avaliou este produto
    const existingRating = await this.prisma.rating.findFirst({
      where: {
        products_id: productId,
        user_id_user: userId,
      },
    });

    let rating;
    if (existingRating) {
      // Atualiza a avaliação existente
      rating = await this.prisma.rating.update({
        where: { id: existingRating.id },
        data: { rating: createRatingDto.rating },
        include: {
          user: {
            select: {
              username: true,
            },
          },
        },
      });
    } else {
      // Cria uma nova avaliação
      rating = await this.prisma.rating.create({
        data: {
          rating: createRatingDto.rating,
          products_id: productId,
          user_id_user: userId,
        },
        include: {
          user: {
            select: {
              username: true,
            },
          },
        },
      });
    }

    // Atualiza a média de avaliação do produto
    await this.updateProductAverageRating(productId);

    return {
      id: rating.id.toString(),
      rating: rating.rating,
      created_at: rating.created_at,
      user: rating.user,
    };
  }

  async getAverageRating(productId: bigint): Promise<AverageRatingDto> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    const ratings = await this.prisma.rating.findMany({
      where: { products_id: productId },
    });

    const total = ratings.length;
    const average = total > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / total
      : 0;

    return {
      average: Math.round(average * 10) / 10, // Arredonda para 1 casa decimal
      total,
    };
  }

  private async updateProductAverageRating(productId: bigint): Promise<void> {
    const { average } = await this.getAverageRating(productId);

    await this.prisma.product.update({
      where: { id: productId },
      data: { avaliation: average },
    });
  }
}
