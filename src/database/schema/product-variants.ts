import { relations } from 'drizzle-orm';
import {
  char,
  integer,
  numeric,
  pgTable,
  serial,
  varchar,
} from 'drizzle-orm/pg-core';
import { cartItems } from './cart-items';
import { products } from './products';

export const productVariants = pgTable('product_variants', {
  id: serial('id').primaryKey(),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  colorName: varchar('color_name', { length: 50 }).notNull(),
  colorHex: char('color_hex', { length: 7 }).notNull(), // e.g., #FF0000
  size: varchar('size', { length: 20 }), // Nullable - not all products have sizes
  stockQuantity: integer('stock_quantity').default(0).notNull(),
  priceAdjustment: numeric('price_adjustment', { precision: 10, scale: 2 })
    .default('0')
    .notNull(),
});

export const productVariantsRelations = relations(
  productVariants,
  ({ one, many }) => ({
    product: one(products, {
      fields: [productVariants.productId],
      references: [products.id],
    }),
    cartItems: many(cartItems),
  }),
);

export type ProductVariant = typeof productVariants.$inferSelect;
export type NewProductVariant = typeof productVariants.$inferInsert;
