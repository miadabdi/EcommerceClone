import { relations } from "drizzle-orm";
import {
  numeric,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull(),
  averageRating: real("average_rating").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const productsRelations = relations(products, ({ many }) => ({
  // Relations will be added as we create other tables
}));

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
