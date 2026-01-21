import { relations } from 'drizzle-orm';
import { pgTable, serial, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { cartItems } from './cart-items';
import { profiles } from './profiles';

export const carts = pgTable('carts', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').references(() => profiles.id, {
    onDelete: 'cascade',
  }), // Nullable for guest carts
  sessionId: varchar('session_id', { length: 255 }), // For guest cart tracking
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const cartsRelations = relations(carts, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [carts.userId],
    references: [profiles.id],
  }),
  items: many(cartItems),
}));

export type Cart = typeof carts.$inferSelect;
export type NewCart = typeof carts.$inferInsert;
