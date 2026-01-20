import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response DTO for a single product in the list
 */
export class ProductListItemDto {
  @ApiProperty({ description: 'Product ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Product title', example: 'Classic T-Shirt' })
  title: string;

  @ApiProperty({ description: 'Base price', example: '29.99' })
  basePrice: string;

  @ApiProperty({ description: 'Average rating', example: 4.5 })
  averageRating: number;

  @ApiPropertyOptional({
    description: 'URL of the main product image',
    example: 'https://example.com/images/product.jpg',
    nullable: true,
  })
  mainImage: string | null;
}

/**
 * Response DTO for paginated product list (GET /products)
 */
export class ProductListResponseDto {
  @ApiProperty({
    description: 'List of products',
    type: [ProductListItemDto],
  })
  items: ProductListItemDto[];

  @ApiProperty({ description: 'Total number of products', example: 100 })
  total: number;

  @ApiProperty({ description: 'Number of items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Number of items skipped', example: 0 })
  offset: number;
}
