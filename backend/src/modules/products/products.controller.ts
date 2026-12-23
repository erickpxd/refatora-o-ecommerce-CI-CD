import {
  Body,
  Controller,
  DefaultValuePipe,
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
} from "@nestjs/common";
import type { Request } from "express";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags
} from "@nestjs/swagger";
import { Category, Role } from "@prisma/client";
import { Roles } from "src/decorators/roles";
import { Public } from "../../decorators/public";
import { UserPayload } from "../auth/auth.service";
import { CommentResponseDto, CreateCommentDto } from "./dto/createComment.dto";
import { AverageRatingDto, CreateRatingDto, RatingResponseDto } from "./dto/createRating.dto";
import { ProductCreationDto } from "./dto/productCreation.dto";
import { ProductGetDto } from "./dto/ProductGet.dto";
import { ProductsService } from "./products.service";

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) { }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Get("all")
  @ApiOperation({ summary: 'Get all products with filters and pagination (Public)' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of products',
    type: [ProductGetDto],
  })
  @ApiQuery({ name: 'category', required: false, enum: Category, description: 'Filter by category' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search in name and description' })
  @ApiQuery({ name: 'sortBy', required: false, type: String, description: 'Field to sort by' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  @ApiQuery({ name: 'priceMin', required: false, type: Number, description: 'Minimum price filter' })
  @ApiQuery({ name: 'priceMax', required: false, type: Number, description: 'Maximum price filter' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'pageSize', required: false, type: Number, description: 'Items per page' })
  async getAll(
    @Query("category") category?: string,
    @Query("search") search?: string,
    @Query("sortBy") sortBy?: string,
    @Query("sortOrder") sortOrder: "asc" | "desc" = "asc",
    @Query('priceMin') priceMin?: number,
    @Query('priceMax') priceMax?: number,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query("pageSize", new DefaultValuePipe(10), ParseIntPipe) pageSize = 10
  ): Promise<ProductGetDto[]> {
    const normalizedCategory = this.normalizeCategory(category);

    return this.productsService.findAll(
      normalizedCategory,
      search,
      sortBy,
      sortOrder,
      priceMin,
      priceMax,
      page,
      pageSize
    );
  }

  private normalizeCategory(category?: string): Category | undefined {
    if (!category) return undefined;
    const normalized = category.toUpperCase();
    return Object.values(Category).includes(normalized as Category)
      ? (normalized as Category)
      : undefined;
  }

  @Roles(Role.seller, Role.admin)
  @Get("my")
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'List products from the authenticated seller/admin' })
  @ApiResponse({
    status: 200,
    description: 'Returns products created by the authenticated user',
    type: [ProductGetDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getMyProducts(@Req() req: Request) {
    const user = req['user'] as UserPayload;
    return this.productsService.findProductsByUser(Number(user.sub));
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Get(":id")
  @ApiOperation({ summary: 'Get a single product by ID (Public)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Product ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns product details',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Roles(Role.seller, Role.admin)
  @Post("create")
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a new product (Seller only)' })
  @ApiResponse({
    status: 201,
    description: 'Product created successfully',
    type: ProductGetDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only sellers can create products',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async create(@Req() req: Request, @Body() body: ProductCreationDto) {
    const user = req["user"] as UserPayload;
    return this.productsService.create(body, user.email);
  }

  @Roles(Role.seller, Role.admin)
  @Put(":id")
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update a product (Only by creator)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Product ID' })
  @ApiResponse({
    status: 200,
    description: 'Product updated successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - You can only update your own products',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
    @Body() body: Partial<ProductCreationDto>
  ) {
    const user = req["user"] as UserPayload;
    return this.productsService.update(id, body, Number(user.sub), user.role);
  }

  @Roles(Role.seller, Role.admin)
  @Delete(":id")
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Delete a product (Only by creator)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Product ID' })
  @ApiResponse({
    status: 200,
    description: 'Product deleted successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - You can only delete your own products',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request
  ) {
    const user = req["user"] as UserPayload;
    return this.productsService.remove(id, Number(user.sub), user.role);
  }

  @Post(":id/comments")
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Add a comment to a product (Authenticated users)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Product ID' })
  @ApiResponse({
    status: 201,
    description: 'Comment created successfully',
    type: CommentResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async createComment(
    @Param('id') id: string,
    @Req() req: Request,
    @Body() body: CreateCommentDto
  ): Promise<CommentResponseDto> {
    const user = req["user"] as UserPayload;
    return this.productsService.createComment(BigInt(id), BigInt(user.sub), body);
  }

  @Post(":id/ratings")
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Rate a product (Authenticated users)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Product ID' })
  @ApiResponse({
    status: 201,
    description: 'Rating created/updated successfully',
    type: RatingResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async createRating(
    @Param('id') id: string,
    @Req() req: Request,
    @Body() body: CreateRatingDto
  ): Promise<RatingResponseDto> {
    const user = req["user"] as UserPayload;
    return this.productsService.createRating(BigInt(id), BigInt(user.sub), body);
  }

  @Public()
  @Get(":id/ratings/average")
  @ApiOperation({ summary: 'Get average rating of a product (Public)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Product ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns average rating and total count',
    type: AverageRatingDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async getAverageRating(
    @Param('id') id: string
  ): Promise<AverageRatingDto> {
    return this.productsService.getAverageRating(BigInt(id));
  }
}
