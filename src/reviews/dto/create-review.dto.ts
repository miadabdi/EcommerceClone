import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO for POST /products/:productId/reviews path parameters
 */
export class CreateReviewParamsDto {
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
 * DTO for POST /products/:productId/reviews request body
 */
export class CreateReviewBodyDto {
  @ApiProperty({
    description: 'Rating from 1 to 5',
    minimum: 1,
    maximum: 5,
    example: 5,
  })
  @IsInt({ message: 'Rating must be an integer' })
  @Min(1, { message: 'Rating must be at least 1' })
  @Max(5, { message: 'Rating must be at most 5' })
  rating: number;

  @ApiPropertyOptional({
    description: 'Review comment (optional)',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString({ message: 'Comment must be a string' })
  @MaxLength(2000, { message: 'Comment must be at most 2000 characters' })
  comment?: string;
}
