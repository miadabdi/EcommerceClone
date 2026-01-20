import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import type {
  DatabaseType,
  TransactionType,
} from '../database/database.module';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../database/schema';
import {
  NewCart,
  NewCartItem,
  cartItems,
  carts,
  productImages,
  productVariants,
  products,
} from '../database/schema';
import type { AddToCartBodyDto, UpdateCartItemBodyDto } from './dto';
import { CartItemDto, CartResponseDto } from './responses';

@Injectable()
export class CartService {
  constructor(
    @Inject(DRIZZLE)
    private readonly db: DatabaseType,
  ) {}

  /**
   * Get or create a cart for a user or session
   * @param userId - Optional user ID
   * @param sessionId - Optional session ID
   * @param tx - Optional transaction to use
   */
  async getOrCreateCart(
    userId?: string,
    sessionId?: string,
    tx?: TransactionType,
  ): Promise<schema.Cart> {
    const manager = tx ?? this.db;
    if (!userId && !sessionId) {
      throw new BadRequestException(
        'Either userId or sessionId must be provided',
      );
    }

    // Try to find existing cart
    let cart: schema.Cart | undefined;

    if (userId) {
      const [existingCart] = await manager
        .select()
        .from(carts)
        .where(eq(carts.userId, userId))
        .limit(1);
      cart = existingCart;
    } else if (sessionId) {
      const [existingCart] = await manager
        .select()
        .from(carts)
        .where(eq(carts.sessionId, sessionId))
        .limit(1);
      cart = existingCart;
    }

    if (cart) {
      return cart;
    }

    // Create new cart
    const newCart: NewCart = {
      userId: userId || null,
      sessionId: sessionId || null,
    };

    const [created] = await manager.insert(carts).values(newCart).returning();
    return created;
  }

  /**
   * Get cart with all items and computed subtotal
   * @param userId - Optional user ID
   * @param sessionId - Optional session ID
   * @param tx - Optional transaction to use
   */
  async getCart(
    userId?: string,
    sessionId?: string,
    tx?: TransactionType,
  ): Promise<CartResponseDto> {
    const manager = tx ?? this.db;
    const cart = await this.getOrCreateCart(userId, sessionId, tx);

    // Get cart items with variant and product details
    const items = await manager
      .select({
        itemId: cartItems.id,
        quantity: cartItems.quantity,
        variantId: productVariants.id,
        colorName: productVariants.colorName,
        colorHex: productVariants.colorHex,
        size: productVariants.size,
        priceAdjustment: productVariants.priceAdjustment,
        stockQuantity: productVariants.stockQuantity,
        productId: products.id,
        productTitle: products.title,
        basePrice: products.basePrice,
      })
      .from(cartItems)
      .innerJoin(
        productVariants,
        eq(cartItems.productVariantId, productVariants.id),
      )
      .innerJoin(products, eq(productVariants.productId, products.id))
      .where(eq(cartItems.cartId, cart.id));

    // Get main images for products
    const productIds = [...new Set(items.map((i) => i.productId))];
    const images =
      productIds.length > 0
        ? await manager
            .select()
            .from(productImages)
            .where(sql`${productImages.productId} IN ${productIds}`)
        : [];

    const imageMap = new Map<number, string>();
    for (const img of images) {
      if (!imageMap.has(img.productId)) {
        imageMap.set(img.productId, img.imageUrl);
      }
    }

    // Build response with computed totals
    let subtotal = 0;
    const cartItemDetails: CartItemDto[] = items.map((item) => {
      const basePrice = parseFloat(item.basePrice);
      const priceAdjustment = parseFloat(item.priceAdjustment);
      const itemTotal = (basePrice + priceAdjustment) * item.quantity;
      subtotal += itemTotal;

      return {
        id: item.itemId,
        quantity: item.quantity,
        variant: {
          id: item.variantId,
          colorName: item.colorName,
          colorHex: item.colorHex,
          size: item.size,
          priceAdjustment: item.priceAdjustment,
          stockQuantity: item.stockQuantity,
        },
        product: {
          id: item.productId,
          title: item.productTitle,
          basePrice: item.basePrice,
          mainImage: imageMap.get(item.productId) || null,
        },
        itemTotal: Math.round(itemTotal * 100) / 100,
      };
    });

    return {
      id: cart.id,
      userId: cart.userId,
      sessionId: cart.sessionId,
      items: cartItemDetails,
      subtotal: Math.round(subtotal * 100) / 100,
      itemCount: cartItemDetails.reduce((sum, item) => sum + item.quantity, 0),
    };
  }

  /**
   * Add item to cart with stock validation
   * @param userId - Optional user ID
   * @param sessionId - Optional session ID
   * @param dto - Add to cart data
   * @param tx - Optional transaction to use
   */
  async addItem(
    userId: string | undefined,
    sessionId: string | undefined,
    dto: AddToCartBodyDto,
    tx?: TransactionType,
  ): Promise<CartResponseDto> {
    const manager = tx ?? this.db;
    // Validate variant exists and has stock
    const [variant] = await manager
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, dto.variantId))
      .limit(1);

    if (!variant) {
      throw new NotFoundException(
        `Product variant with ID ${dto.variantId} not found`,
      );
    }

    const cart = await this.getOrCreateCart(userId, sessionId, tx);

    // Check if item already exists in cart
    const [existingItem] = await manager
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.cartId, cart.id),
          eq(cartItems.productVariantId, dto.variantId),
        ),
      )
      .limit(1);

    const quantityToAdd = dto.quantity ?? 1;
    const newQuantity = existingItem
      ? existingItem.quantity + quantityToAdd
      : quantityToAdd;

    // Validate stock
    if (newQuantity > variant.stockQuantity) {
      throw new BadRequestException({
        error: 'Insufficient stock',
        message: `Only ${variant.stockQuantity} items available in stock`,
        available: variant.stockQuantity,
        requested: newQuantity,
      });
    }

    if (existingItem) {
      // Update quantity
      await manager
        .update(cartItems)
        .set({ quantity: newQuantity })
        .where(eq(cartItems.id, existingItem.id));
    } else {
      // Create new cart item
      const newItem: NewCartItem = {
        cartId: cart.id,
        productVariantId: dto.variantId,
        quantity: dto.quantity,
      };
      await manager.insert(cartItems).values(newItem);
    }

    // Update cart timestamp
    await manager
      .update(carts)
      .set({ updatedAt: new Date() })
      .where(eq(carts.id, cart.id));

    return this.getCart(userId, sessionId, tx);
  }

  /**
   * Update item quantity with stock validation
   * @param userId - Optional user ID
   * @param sessionId - Optional session ID
   * @param itemId - Cart item ID
   * @param dto - Update quantity data
   * @param tx - Optional transaction to use
   */
  async updateItemQuantity(
    userId: string | undefined,
    sessionId: string | undefined,
    itemId: number,
    dto: UpdateCartItemBodyDto,
    tx?: TransactionType,
  ): Promise<CartResponseDto> {
    const manager = tx ?? this.db;
    const cart = await this.getOrCreateCart(userId, sessionId, tx);

    // Find the cart item
    const [item] = await manager
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)))
      .limit(1);

    if (!item) {
      throw new NotFoundException(`Cart item with ID ${itemId} not found`);
    }

    // Get variant for stock check
    const [variant] = await manager
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, item.productVariantId))
      .limit(1);

    if (!variant) {
      throw new NotFoundException('Product variant no longer exists');
    }

    // Validate stock
    if (dto.quantity > variant.stockQuantity) {
      throw new BadRequestException({
        error: 'Insufficient stock',
        message: `Only ${variant.stockQuantity} items available in stock`,
        available: variant.stockQuantity,
        requested: dto.quantity,
      });
    }

    // Update quantity
    await manager
      .update(cartItems)
      .set({ quantity: dto.quantity })
      .where(eq(cartItems.id, itemId));

    // Update cart timestamp
    await manager
      .update(carts)
      .set({ updatedAt: new Date() })
      .where(eq(carts.id, cart.id));

    return this.getCart(userId, sessionId, tx);
  }

  /**
   * Remove item from cart
   * @param userId - Optional user ID
   * @param sessionId - Optional session ID
   * @param itemId - Cart item ID
   * @param tx - Optional transaction to use
   */
  async removeItem(
    userId: string | undefined,
    sessionId: string | undefined,
    itemId: number,
    tx?: TransactionType,
  ): Promise<CartResponseDto> {
    const manager = tx ?? this.db;
    const cart = await this.getOrCreateCart(userId, sessionId, tx);

    // Find and verify ownership
    const [item] = await manager
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)))
      .limit(1);

    if (!item) {
      throw new NotFoundException(`Cart item with ID ${itemId} not found`);
    }

    // Delete the item
    await manager.delete(cartItems).where(eq(cartItems.id, itemId));

    // Update cart timestamp
    await manager
      .update(carts)
      .set({ updatedAt: new Date() })
      .where(eq(carts.id, cart.id));

    return this.getCart(userId, sessionId, tx);
  }

  /**
   * Merge guest cart into user cart on login
   * @param sessionId - Guest session ID
   * @param userId - User ID to merge into
   * @param tx - Optional transaction to use
   */
  async mergeGuestCart(
    sessionId: string,
    userId: string,
    tx?: TransactionType,
  ): Promise<CartResponseDto> {
    const manager = tx ?? this.db;
    // Find guest cart
    const [guestCart] = await manager
      .select()
      .from(carts)
      .where(eq(carts.sessionId, sessionId))
      .limit(1);

    if (!guestCart) {
      // No guest cart, just return user's cart
      return this.getCart(userId, undefined, tx);
    }

    // Get or create user cart
    const userCart = await this.getOrCreateCart(userId, undefined, tx);

    // Get guest cart items
    const guestItems = await manager
      .select()
      .from(cartItems)
      .where(eq(cartItems.cartId, guestCart.id));

    // Merge items
    for (const guestItem of guestItems) {
      // Check if user already has this variant
      const [existingItem] = await manager
        .select()
        .from(cartItems)
        .where(
          and(
            eq(cartItems.cartId, userCart.id),
            eq(cartItems.productVariantId, guestItem.productVariantId),
          ),
        )
        .limit(1);

      // Get variant for stock check
      const [variant] = await manager
        .select()
        .from(productVariants)
        .where(eq(productVariants.id, guestItem.productVariantId))
        .limit(1);

      if (!variant) continue;

      const newQuantity = existingItem
        ? existingItem.quantity + guestItem.quantity
        : guestItem.quantity;

      // Cap at available stock
      const finalQuantity = Math.min(newQuantity, variant.stockQuantity);

      if (existingItem) {
        await manager
          .update(cartItems)
          .set({ quantity: finalQuantity })
          .where(eq(cartItems.id, existingItem.id));
      } else if (finalQuantity > 0) {
        await manager.insert(cartItems).values({
          cartId: userCart.id,
          productVariantId: guestItem.productVariantId,
          quantity: finalQuantity,
        });
      }
    }

    // Delete guest cart (cascade deletes items)
    await manager.delete(carts).where(eq(carts.id, guestCart.id));

    // Update user cart timestamp
    await manager
      .update(carts)
      .set({ updatedAt: new Date() })
      .where(eq(carts.id, userCart.id));

    return this.getCart(userId, undefined, tx);
  }
}
