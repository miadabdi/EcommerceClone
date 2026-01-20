import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { GetProductByIdParamsDto, GetProductsQueryDto } from './dto';
import { ProductsService } from './products.service';
import { ProductDetailResponseDto, ProductListResponseDto } from './responses';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated list of products' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (default: 10, max: 100)',
  })
  @ApiQuery({
    name: 'offset',
    required: false,
    type: Number,
    description: 'Number of items to skip (default: 0)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of products with pagination info',
    type: ProductListResponseDto,
  })
  async findAll(
    @Query() query: GetProductsQueryDto,
  ): Promise<ProductListResponseDto> {
    return this.productsService.findAll(query.limit, query.offset);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product details by ID' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Product ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Product details with images and variants',
    type: ProductDetailResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid product ID' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findOne(
    @Param() params: GetProductByIdParamsDto,
  ): Promise<ProductDetailResponseDto> {
    return this.productsService.findOne(params.id);
  }
}
