import type { FridgeItem, RecipeIngredient } from "./entities.js";
import { findMatch } from "./match.js";
import { findUnit, type UnitKind } from "./units.js";

// unitKind used by fridge when mismatch with recipe
export function mismatchedKind(
  ingredient: RecipeIngredient,
  items: FridgeItem[],
): UnitKind | undefined {
  const recipeKind = findUnit(ingredient.unit)?.kind;
  const batches = findMatch(ingredient.name, items);
  if (recipeKind === undefined || batches.length === 0) {
    return undefined;
  }
  // already exists
  if (batches.some((batch) => findUnit(batch.unit)?.kind === recipeKind)) {
    return undefined;
  }
  return findUnit(batches[0]?.unit ?? "")?.kind;
}

// spoonacular request
export const TARGETS: Record<UnitKind, { spoonacular: string; unit: string }> =
  {
    weight: { spoonacular: "grams", unit: "g" },
    volume: { spoonacular: "ml", unit: "ml" },
    count: { spoonacular: "piece", unit: "piece" },
  };

// convert via spoonacular function
export function convertedIngredient(
  name: string,
  targetAmount: number,
  kind: UnitKind,
): RecipeIngredient {
  const quantity =
    kind === "count"
      ? Math.max(0.5, Math.round(targetAmount * 2) / 2)
      : Math.round(targetAmount * 100) / 100;
  return { name, quantity, unit: TARGETS[kind].unit };
}
