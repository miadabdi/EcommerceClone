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
 * Response DTO for created review (POST /products/:productId/reviews)
 */
export class CreateReviewResponseDto {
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
