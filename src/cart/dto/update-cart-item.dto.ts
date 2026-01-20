import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsPositive } from 'class-validator';

/**
 * DTO for PATCH /cart/items/:itemId path parameters
 */
export class UpdateCartItemParamsDto {
  @ApiProperty({
    description: 'Cart item ID',
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'Item ID must be an integer' })
  @IsPositive({ message: 'Item ID must be a positive integer' })
  itemId: number;
}

/**
 * DTO for PATCH /cart/items/:itemId request body
 */
export class UpdateCartItemBodyDto {
  @ApiProperty({
    description: 'New quantity',
    example: 2,
  })
  @IsInt({ message: 'Quantity must be an integer' })
  @IsPositive({ message: 'Quantity must be at least 1' })
  quantity: number;
}
