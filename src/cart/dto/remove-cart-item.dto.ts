import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsPositive } from 'class-validator';

/**
 * DTO for DELETE /cart/items/:itemId path parameters
 */
export class RemoveCartItemParamsDto {
  @ApiProperty({
    description: 'Cart item ID',
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'Item ID must be an integer' })
  @IsPositive({ message: 'Item ID must be a positive integer' })
  itemId: number;
}
