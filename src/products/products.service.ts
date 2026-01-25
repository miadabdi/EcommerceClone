import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { asc, eq, sql } from 'drizzle-orm';
import type {
  DatabaseType,
  TransactionType,
} from '../database/database.module';
import { DRIZZLE } from '../database/database.module';
import {
  productImages,
  products,
  ProductVariant,
  productVariants,
} from '../database/schema';
import {
  ProductDetailResponseDto,
  ProductListItemDto,
  ProductListResponseDto,
} from './responses';

@Injectable()
export class ProductsService {
  constructor(
    @Inject(DRIZZLE)
    private readonly db: DatabaseType,
  ) {}

  /**
   * Get paginated list of products
   * @param limit - Number of products to return
   * @param offset - Number of products to skip
   * @param tx - Optional transaction to use
   */
  async findAll(
    limit: number,
    offset: number,
    tx?: TransactionType,
  ): Promise<ProductListResponseDto> {
    const manager = tx ?? this.db;

    // Subquery to get the first image (by display_order) for each product using DISTINCT ON
    const mainImageSubquery = manager
      .selectDistinctOn([productImages.productId], {
        productId: productImages.productId,
        imageUrl: productImages.imageUrl,
      })
      .from(productImages)
      .orderBy(productImages.productId, asc(productImages.displayOrder))
      .as('main_image');

    // Get products with their main image using LEFT JOIN and count in parallel
    const [countResult, productsList] = await Promise.all([
      manager.select({ count: sql<number>`count(*)::int` }).from(products),
      manager
        .select({
          id: products.id,
          title: products.title,
          basePrice: products.basePrice,
          averageRating: products.averageRating,
          mainImage: mainImageSubquery.imageUrl,
        })
        .from(products)
        .leftJoin(
          mainImageSubquery,
          eq(mainImageSubquery.productId, products.id),
        )
        .orderBy(asc(products.createdAt))
        .limit(limit)
        .offset(offset),
    ]);

    const items: ProductListItemDto[] = productsList.map((p) => ({
      id: p.id,
      title: p.title,
      basePrice: p.basePrice,
      averageRating: p.averageRating,
      mainImage: p.mainImage,
    }));

    return {
      items,
      total: countResult[0].count,
      limit,
      offset,
    };
  }

  /**
   * Get product details by ID
   * @param id - Product ID
   * @param tx - Optional transaction to use
   */
  async findOne(
    id: number,
    tx?: TransactionType,
  ): Promise<ProductDetailResponseDto> {
    const manager = tx ?? this.db;

    // Fetch product, images, and variants in parallel
    const [productResult, images, variants] = await Promise.all([
      manager.select().from(products).where(eq(products.id, id)).limit(1),
      manager
        .select()
        .from(productImages)
        .where(eq(productImages.productId, id))
        .orderBy(asc(productImages.displayOrder)),
      manager
        .select()
        .from(productVariants)
        .where(eq(productVariants.productId, id)),
    ]);

    const product = productResult[0];
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    // Extract unique colors and sizes
    const colorMap = new Map<string, string>();
    const sizeSet = new Set<string>();

    for (const variant of variants) {
      colorMap.set(variant.colorName, variant.colorHex);
      if (variant.size) {
        sizeSet.add(variant.size);
      }
    }

    const availableColors = Array.from(colorMap.entries()).map(
      ([name, hex]) => ({
        name,
        hex,
      }),
    );

    const availableSizes = Array.from(sizeSet);

    return {
      id: product.id,
      title: product.title,
      description: product.description,
      basePrice: product.basePrice,
      averageRating: product.averageRating,
      createdAt: product.createdAt,
      images,
      variants,
      availableColors,
      availableSizes,
    };
  }

  /**
   * Find a specific variant by product ID, color, and size
   * @param productId - Product ID
   * @param colorName - Optional color name filter
   * @param size - Optional size filter
   * @param tx - Optional transaction to use
   */
  async findVariant(
    productId: number,
    colorName?: string,
    size?: string,
    tx?: TransactionType,
  ): Promise<ProductVariant | null> {
    const manager = tx ?? this.db;

    const query = manager
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, productId));

    const variants = await query;

    // Filter by color and size
    const matched = variants.find((v) => {
      const colorMatch = !colorName || v.colorName === colorName;
      const sizeMatch = !size || v.size === size;
      return colorMatch && sizeMatch;
    });

    return matched || null;
  }
}
