import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsPositive } from 'class-validator';
import { PaginationQueryDto } from '../../common';

/**
 * DTO for GET /products/:productId/reviews path parameters
 */
export class GetReviewsParamsDto {
  @ApiProperty({
    description: 'Product ID',
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'Product ID must be an integer' })
  @IsPositive({ message: 'Product ID must be a positive integer' })
  productId: number;
}

/**
 * DTO for GET /products/:productId/reviews query parameters
 */
export class GetReviewsQueryDto extends PaginationQueryDto {}
