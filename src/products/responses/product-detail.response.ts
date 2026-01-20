import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Product image DTO
 */
export class ProductImageDto {
  @ApiProperty({ description: 'Image ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Product ID', example: 1 })
  productId: number;

  @ApiProperty({
    description: 'Image URL',
    example: 'https://example.com/images/product.jpg',
  })
  imageUrl: string;

  @ApiProperty({ description: 'Display order', example: 0 })
  displayOrder: number;
}

/**
 * Product variant DTO
 */
export class ProductVariantDto {
  @ApiProperty({ description: 'Variant ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Product ID', example: 1 })
  productId: number;

  @ApiProperty({ description: 'Color name', example: 'Navy Blue' })
  colorName: string;

  @ApiProperty({ description: 'Color hex code', example: '#000080' })
  colorHex: string;

  @ApiPropertyOptional({
    description: 'Size',
    example: 'M',
    nullable: true,
  })
  size: string | null;

  @ApiProperty({ description: 'Stock quantity', example: 50 })
  stockQuantity: number;

  @ApiProperty({ description: 'Price adjustment', example: '0.00' })
  priceAdjustment: string;
}

/**
 * Available color option DTO
 */
export class ColorOptionDto {
  @ApiProperty({ description: 'Color name', example: 'Navy Blue' })
  name: string;

  @ApiProperty({ description: 'Color hex code', example: '#000080' })
  hex: string;
}

/**
 * Response DTO for product details (GET /products/:id)
 */
export class ProductDetailResponseDto {
  @ApiProperty({ description: 'Product ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Product title', example: 'Classic T-Shirt' })
  title: string;

  @ApiPropertyOptional({
    description: 'Product description',
    example: 'A comfortable cotton t-shirt',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({ description: 'Base price', example: '29.99' })
  basePrice: string;

  @ApiProperty({ description: 'Average rating', example: 4.5 })
  averageRating: number;

  @ApiProperty({
    description: 'Creation date',
    example: '2025-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Product images',
    type: [ProductImageDto],
  })
  images: ProductImageDto[];

  @ApiProperty({
    description: 'Product variants',
    type: [ProductVariantDto],
  })
  variants: ProductVariantDto[];

  @ApiProperty({
    description: 'Available color options',
    type: [ColorOptionDto],
  })
  availableColors: ColorOptionDto[];

  @ApiProperty({
    description: 'Available sizes',
    type: [String],
    example: ['S', 'M', 'L', 'XL'],
  })
  availableSizes: string[];
}
