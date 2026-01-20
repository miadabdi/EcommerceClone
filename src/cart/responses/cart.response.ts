import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Variant info in cart item
 */
export class CartItemVariantDto {
  @ApiProperty({ description: 'Variant ID', example: 1 })
  id: number;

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

  @ApiProperty({ description: 'Price adjustment', example: '0.00' })
  priceAdjustment: string;

  @ApiProperty({ description: 'Stock quantity available', example: 50 })
  stockQuantity: number;
}

/**
 * Product info in cart item
 */
export class CartItemProductDto {
  @ApiProperty({ description: 'Product ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Product title', example: 'Classic T-Shirt' })
  title: string;

  @ApiProperty({ description: 'Base price', example: '29.99' })
  basePrice: string;

  @ApiPropertyOptional({
    description: 'Main product image URL',
    example: 'https://example.com/images/product.jpg',
    nullable: true,
  })
  mainImage: string | null;
}

/**
 * Single cart item DTO
 */
export class CartItemDto {
  @ApiProperty({ description: 'Cart item ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Quantity', example: 2 })
  quantity: number;

  @ApiProperty({
    description: 'Product variant details',
    type: CartItemVariantDto,
  })
  variant: CartItemVariantDto;

  @ApiProperty({
    description: 'Product details',
    type: CartItemProductDto,
  })
  product: CartItemProductDto;

  @ApiProperty({ description: 'Total price for this item', example: 59.98 })
  itemTotal: number;
}

/**
 * Response DTO for cart (GET /cart)
 */
export class CartResponseDto {
  @ApiProperty({ description: 'Cart ID', example: 1 })
  id: number;

  @ApiPropertyOptional({
    description: 'User ID (for authenticated users)',
    example: 'uuid-string',
    nullable: true,
  })
  userId: string | null;

  @ApiPropertyOptional({
    description: 'Session ID (for guest users)',
    example: 'guest_123456_abc',
    nullable: true,
  })
  sessionId: string | null;

  @ApiProperty({
    description: 'Cart items',
    type: [CartItemDto],
  })
  items: CartItemDto[];

  @ApiProperty({ description: 'Cart subtotal', example: 89.97 })
  subtotal: number;

  @ApiProperty({ description: 'Total number of items in cart', example: 3 })
  itemCount: number;
}
