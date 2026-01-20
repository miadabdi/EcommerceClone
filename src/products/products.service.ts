import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { asc, eq, sql } from "drizzle-orm";
import type {
  DatabaseType,
  TransactionType,
} from "../database/database.module";
import { DRIZZLE } from "../database/database.module";
import {
  productImages,
  products,
  ProductVariant,
  productVariants,
} from "../database/schema";
import {
  ProductDetailResponseDto,
  ProductListItemDto,
  ProductListResponseDto,
} from "./responses";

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

    // Get total count
    const [{ count }] = await manager
      .select({ count: sql<number>`count(*)::int` })
      .from(products);

    // Get products with their main image (lowest display_order)
    const productsList = await manager
      .select({
        id: products.id,
        title: products.title,
        basePrice: products.basePrice,
        averageRating: products.averageRating,
      })
      .from(products)
      .orderBy(asc(products.createdAt))
      .limit(limit)
      .offset(offset);

    // Get main images for all products
    const productIds = productsList.map((p) => p.id);
    const images =
      productIds.length > 0
        ? await manager
            .select()
            .from(productImages)
            .where(sql`${productImages.productId} IN ${productIds}`)
            .orderBy(asc(productImages.displayOrder))
        : [];

    // Map main image to each product
    const imageMap = new Map<number, string>();
    for (const img of images) {
      if (!imageMap.has(img.productId)) {
        imageMap.set(img.productId, img.imageUrl);
      }
    }

    const items: ProductListItemDto[] = productsList.map((p) => ({
      id: p.id,
      title: p.title,
      basePrice: p.basePrice,
      averageRating: p.averageRating,
      mainImage: imageMap.get(p.id) || null,
    }));

    return {
      items,
      total: count,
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
    // Get product
    const [product] = await manager
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    // Get all images
    const images = await manager
      .select()
      .from(productImages)
      .where(eq(productImages.productId, id))
      .orderBy(asc(productImages.displayOrder));

    // Get all variants
    const variants = await manager
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, id));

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
