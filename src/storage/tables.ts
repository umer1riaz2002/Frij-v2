import {
  sqliteTable,
  integer,
  real,
  text,
  primaryKey,
} from "drizzle-orm/sqlite-core";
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

// snapshots of the fridge before save
export const fridgeHistory = sqliteTable("fridge_history", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  savedAt: text("saved_at").notNull(),
  items: text("items").notNull(),
});

// saved Spoonacular results
export const conversionRates = sqliteTable(
  "conversion_rates",
  {
    food: text("food").notNull(),
    fromUnit: text("from_unit").notNull(),
    toUnit: text("to_unit").notNull(),
    rate: real("rate").notNull(),
    savedAt: text("saved_at").notNull(),
  },
  // one rate per food + unit pair
  (table) => [
    primaryKey({ columns: [table.food, table.fromUnit, table.toUnit] }),
  ],
);

// grocery list, each row is an item and its quantity
export const groceryItems = sqliteTable(
  "grocery_items",
  {
    name: text("name").notNull(),
    quantity: real("quantity").notNull(),
    unit: text("unit").notNull(),
  },
  (table) => [primaryKey({ columns: [table.name, table.unit] })],
);
