import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * User info embedded in review response
 */
export class ReviewUserDto {
  @ApiProperty({ description: 'User ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: 'Username', example: 'johndoe' })
  username: string;

  @ApiPropertyOptional({
    description: 'User avatar URL',
    example: 'https://example.com/avatar.jpg',
    nullable: true,
  })
  avatarUrl: string | null;
}

/**
 * Single review item DTO
 */
export class ReviewItemDto {
  @ApiProperty({ description: 'Review ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Product ID', example: 1 })
  productId: number;

  @ApiProperty({ description: 'Rating from 1 to 5', example: 5 })
  rating: number;

  @ApiPropertyOptional({
    description: 'Review comment',
    example: 'Great product!',
    nullable: true,
  })
  comment: string | null;

  @ApiProperty({
    description: 'Creation date',
    example: '2025-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'User who wrote the review',
    type: ReviewUserDto,
  })
  user: ReviewUserDto;
}

/**
 * Response DTO for paginated reviews list (GET /products/:productId/reviews)
 */
export class ReviewListResponseDto {
  @ApiProperty({
    description: 'List of reviews',
    type: [ReviewItemDto],
  })
  items: ReviewItemDto[];

  @ApiProperty({ description: 'Total number of reviews', example: 50 })
  total: number;

  @ApiProperty({ description: 'Number of items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Number of items skipped', example: 0 })
  offset: number;
}
