import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsPositive } from 'class-validator';

/**
 * DTO for POST /cart/items request body
 */
export class AddToCartBodyDto {
  @ApiProperty({
    description: 'Product variant ID',
    example: 1,
  })
  @IsInt({ message: 'Variant ID must be an integer' })
  @IsPositive({ message: 'Variant ID must be a positive integer' })
  variantId: number;

  @ApiPropertyOptional({
    description: 'Quantity to add (defaults to 1)',
    example: 1,
    default: 1,
  })
  @IsOptional()
  @IsInt({ message: 'Quantity must be an integer' })
  @IsPositive({ message: 'Quantity must be at least 1' })
  quantity?: number = 1;
}
