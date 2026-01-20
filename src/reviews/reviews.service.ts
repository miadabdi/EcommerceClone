import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, desc, eq, sql } from "drizzle-orm";
import type {
  DatabaseType,
  TransactionType,
} from "../database/database.module";
import { DRIZZLE } from "../database/database.module";
import { NewReview, products, reviews, users } from "../database/schema";
import type { CreateReviewBodyDto } from "./dto";
import {
  CreateReviewResponseDto,
  ReviewItemDto,
  ReviewListResponseDto,
} from "./responses";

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

    // Check if product exists
    const [product] = await manager
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    // Get total count
    const [{ count }] = await manager
      .select({ count: sql<number>`count(*)::int` })
      .from(reviews)
      .where(eq(reviews.productId, productId));

    // Get reviews with user data
    const reviewsWithUsers = await manager
      .select({
        id: reviews.id,
        productId: reviews.productId,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        userId: users.id,
        username: users.username,
        avatarUrl: users.avatarUrl,
      })
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt))
      .limit(limit)
      .offset(offset);

    const items: ReviewItemDto[] = reviewsWithUsers.map((r) => ({
      id: r.id,
      productId: r.productId,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      user: {
        id: r.userId,
        username: r.username,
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
    // Check if product exists
    const [product] = await manager
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    // Check if user already reviewed this product
    const [existingReview] = await manager
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.productId, productId), eq(reviews.userId, userId)))
      .limit(1);

    if (existingReview) {
      throw new BadRequestException(
        "You have already reviewed this product. Please update your existing review instead.",
      );
    }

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

    // Get user data
    const [user] = await manager
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    return {
      id: created.id,
      productId: created.productId,
      rating: created.rating,
      comment: created.comment,
      createdAt: created.createdAt,
      user: {
        id: user.id,
        username: user.username,
        avatarUrl: user.avatarUrl,
      },
    };
  }
}
