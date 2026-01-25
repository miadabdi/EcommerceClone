import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, sql } from 'drizzle-orm';
import type {
  DatabaseType,
  TransactionType,
} from '../database/database.module';
import { DRIZZLE } from '../database/database.module';
import { NewReview, products, profiles, reviews } from '../database/schema';
import type { CreateReviewBodyDto } from './dto';
import {
  CreateReviewResponseDto,
  ReviewItemDto,
  ReviewListResponseDto,
} from './responses';

@Injectable()
export class ReviewsService {
  constructor(
    @Inject(DRIZZLE)
    private readonly db: DatabaseType,
  ) {}

  /**
   * Get paginated reviews for a product
   * @param productId - Product ID
   * @param limit - Number of reviews to return
   * @param offset - Number of reviews to skip
   * @param tx - Optional transaction to use
   */
  async findByProductId(
    productId: number,
    limit: number,
    offset: number,
    tx?: TransactionType,
  ): Promise<ReviewListResponseDto> {
    const manager = tx ?? this.db;

    // Check if product exists and get count + reviews in parallel
    const [productResult, countResult, reviewsWithProfiles] = await Promise.all(
      [
        manager
          .select({ id: products.id })
          .from(products)
          .where(eq(products.id, productId))
          .limit(1),
        manager
          .select({ count: sql<number>`count(*)::int` })
          .from(reviews)
          .where(eq(reviews.productId, productId)),
        manager
          .select({
            id: reviews.id,
            productId: reviews.productId,
            rating: reviews.rating,
            comment: reviews.comment,
            createdAt: reviews.createdAt,
            userId: profiles.id,
            avatarUrl: profiles.avatarUrl,
          })
          .from(reviews)
          .innerJoin(profiles, eq(reviews.userId, profiles.id))
          .where(eq(reviews.productId, productId))
          .orderBy(desc(reviews.createdAt))
          .limit(limit)
          .offset(offset),
      ],
    );

    if (!productResult[0]) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    const count = countResult[0].count;

    const items: ReviewItemDto[] = reviewsWithProfiles.map((r) => ({
      id: r.id,
      productId: r.productId,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      user: {
        id: r.userId,
        avatarUrl: r.avatarUrl,
      },
    }));

    return {
      items,
      total: count,
      limit,
      offset,
    };
  }

  /**
   * Create a new review for a product
   * @param productId - Product ID
   * @param userId - User ID
   * @param dto - Review data
   * @param tx - Optional transaction to use
   */
  async create(
    productId: number,
    userId: string,
    dto: CreateReviewBodyDto,
    tx?: TransactionType,
  ): Promise<CreateReviewResponseDto> {
    const manager = tx ?? this.db;

    // Check product exists, existing review, and get profile in parallel
    const [productResult, existingReviewResult, profileResult] =
      await Promise.all([
        manager
          .select({ id: products.id })
          .from(products)
          .where(eq(products.id, productId))
          .limit(1),
        manager
          .select({ id: reviews.id })
          .from(reviews)
          .where(
            and(eq(reviews.productId, productId), eq(reviews.userId, userId)),
          )
          .limit(1),
        manager.select().from(profiles).where(eq(profiles.id, userId)).limit(1),
      ]);

    if (!productResult[0]) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    if (existingReviewResult[0]) {
      throw new BadRequestException(
        'You have already reviewed this product. Please update your existing review instead.',
      );
    }

    const profile = profileResult[0];

    // Create the review
    const newReview: NewReview = {
      productId,
      userId,
      rating: dto.rating,
      comment: dto.comment || null,
    };

    const [created] = await manager
      .insert(reviews)
      .values(newReview)
      .returning();

    return {
      id: created.id,
      productId: created.productId,
      rating: created.rating,
      comment: created.comment,
      createdAt: created.createdAt,
      user: {
        id: profile.id,
        avatarUrl: profile.avatarUrl,
      },
    };
  }
}
