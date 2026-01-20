import { relations } from 'drizzle-orm';
import { pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { carts } from './carts';
import { reviews } from './reviews';

export const users = pgTable('users', {
  id: uuid('id').primaryKey(), // Synced with Supabase Auth user ID
  username: varchar('username', { length: 100 }).notNull(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  reviews: many(reviews),
  carts: many(carts),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
