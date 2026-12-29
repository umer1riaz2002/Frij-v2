import * as z from "zod";
import { UNITS } from "./units.js";
import { CATEGORIES } from "./categories.js";
import { SIZES } from "./sizes.js";

// fridge item entitiy defined

export const FridgeItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string().nonempty(),
  quantity: z.number().positive(),
  unit: z
    .string()
    .refine((value) => UNITS.some((unit) => unit.name === value), {
      message: "Invalid unit",
    }),
  category: z.enum(CATEGORIES),
  expiresAt: z.iso.date().optional(),
  addedAt: z.iso.date(),
  size: z.enum(SIZES).optional(),
});

// recipe ingredient entity defined
export const RecipeIngredientSchema = z.object({
  name: z.string().nonempty(),
  quantity: z.number().positive(),
  unit: z
    .string()
    .refine((value) => UNITS.some((unit) => unit.name === value), {
      message: "Invalid unit",
    }),
  size: z.enum(SIZES).optional(),
});

// grocery list item entity
export const GroceryItemSchema = RecipeIngredientSchema.omit({ size: true });

export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;
export type FridgeItem = z.infer<typeof FridgeItemSchema>;
export type GroceryItem = z.infer<typeof GroceryItemSchema>;
