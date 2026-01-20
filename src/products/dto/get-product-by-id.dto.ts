import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsPositive } from 'class-validator';

/**
 * DTO for GET /products/:id path parameters
 */
export class GetProductByIdParamsDto {
  @ApiProperty({
    description: 'Product ID',
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'Product ID must be an integer' })
  @IsPositive({ message: 'Product ID must be a positive integer' })
  id: number;
}
