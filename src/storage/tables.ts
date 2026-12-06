import { sqliteTable, real, text } from "drizzle-orm/sqlite-core";
import { CATEGORIES } from "../core/categories.js";
import { SIZES } from "../core/sizes.js";

export const fridgeItems = sqliteTable("fridge_items", {
  id: text("id", { length: 36 }).primaryKey(),
  name: text("name").notNull(),
  category: text("category", { enum: CATEGORIES }).notNull(),
  quantity: real("quantity").notNull(),
  unit: text("unit").notNull(),
  size: text("size", { enum: SIZES }),
  expiresAt: text("expires_at"),
  addedAt: text("added_at").notNull(),
});
