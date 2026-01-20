import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from '../auth/auth.service';
import type { CurrentUserPayload } from '../auth/decorators';
import { CurrentUser } from '../auth/decorators';
import { SupabaseAuthGuard } from '../auth/guards';
import {
  CreateReviewBodyDto,
  CreateReviewParamsDto,
  GetReviewsParamsDto,
  GetReviewsQueryDto,
} from './dto';
import { CreateReviewResponseDto, ReviewListResponseDto } from './responses';
import { ReviewsService } from './reviews.service';

@ApiTags('Reviews')
@Controller('products/:productId/reviews')
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get reviews for a product' })
  @ApiParam({
    name: 'productId',
    type: Number,
    description: 'Product ID',
  })
  @ApiResponse({
    status: 200,
    description: 'List of reviews for the product',
    type: ReviewListResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid query parameters' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findAll(
    @Param() params: GetReviewsParamsDto,
    @Query() query: GetReviewsQueryDto,
  ): Promise<ReviewListResponseDto> {
    return this.reviewsService.findByProductId(
      params.productId,
      query.limit,
      query.offset,
    );
  }

  @Post()
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a review for a product (requires authentication)',
  })
  @ApiParam({
    name: 'productId',
    type: Number,
    description: 'Product ID',
  })
  @ApiResponse({
    status: 201,
    description: 'Review created successfully',
    type: CreateReviewResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or already reviewed',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async create(
    @Param() params: CreateReviewParamsDto,
    @Body() body: CreateReviewBodyDto,
    @CurrentUser() user: CurrentUserPayload,
  ): Promise<CreateReviewResponseDto> {
    // Sync user profile (creates if doesn't exist)
    await this.authService.syncUserProfile({
      id: user.id,
      email: user.email,
      username: user.username,
    });

    return this.reviewsService.create(params.productId, user.id, body);
  }
}
