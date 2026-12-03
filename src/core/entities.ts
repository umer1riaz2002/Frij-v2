import * as z from "zod";
import { UNITS } from "./units.js";

// fridge item entitiy defined
//units to be defined in the future
export const FridgeItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string().nonempty(),
  quantity: z.number().positive(),
  unit: z.string().refine((value) =>
    UNITS.some((unit) => unit.name === value, {
      message: "Invalid unit",
    }),
  ),
  category: z.string().nonempty(),
  expiresAt: z.iso.date().optional(),
  addedAt: z.iso.date(),
  size: z.enum(["small", "medium", "large"]).optional(),
});

// recipe ingredient entity defined
export const RecipeIngredientSchema = z.object({
  name: z.string().nonempty(),
  quantity: z.number().positive(),
  unit: z.string().refine((value) =>
    UNITS.some((unit) => unit.name === value, {
      message: "Invalid unit",
    }),
  ),
  size: z.enum(["small", "medium", "large"]).optional(),
});

export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;
export type FridgeItem = z.infer<typeof FridgeItemSchema>;
