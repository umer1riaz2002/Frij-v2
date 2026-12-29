import type { FridgeItem, GroceryItem, RecipeIngredient } from "./entities.js";
import { findMatch } from "./match.js";
import { normalizeName } from "./normalize.js";
import { findUnit } from "./units.js";
import { convert } from "./convert.js";

// rounding 2 decimals
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

// recipe ingredients missing from firdge
export function findMissing(
  items: FridgeItem[],
  ingredients: RecipeIngredient[],
): { missing: GroceryItem[]; unsure: string[] } {
  const missing: GroceryItem[] = [];
  const unsure: string[] = [];
  for (const ingredient of ingredients) {
    const unit = findUnit(ingredient.unit);
    const matches = findMatch(ingredient.name, items);
    const batches = matches.filter(
      (batch) => findUnit(batch.unit)?.kind === unit?.kind,
    );
    // different unitKinds
    if (unit === undefined || (batches.length === 0 && matches.length > 0)) {
      unsure.push(ingredient.name);
      continue;
    }
    // add with respect to recipe unitKind
    const have = batches.reduce(
      (sum, batch) => sum + convert(batch.quantity, batch.unit, unit.name),
      0,
    );
    const short = round(ingredient.quantity - have);
    if (short > 0) {
      missing.push({ name: ingredient.name, quantity: short, unit: unit.name });
    }
  }
  return { missing, unsure };
}

// adding items to grocery list
export function addToList(
  list: GroceryItem[],
  additions: GroceryItem[],
): GroceryItem[] {
  let result = list;
  for (const addition of additions) {
    const unit = findUnit(addition.unit);
    if (unit === undefined) {
      throw new Error(`Unknown unit "${addition.unit}"`);
    }
    const name = normalizeName(addition.name);
    // adding to existing item in list
    const existing = result.find(
      (entry) =>
        entry.name === name && findUnit(entry.unit)?.kind === unit.kind,
    );
    if (existing === undefined) {
      result = [
        ...result,
        { name, quantity: addition.quantity, unit: unit.name },
      ];
      continue;
    }
    // convert amount to listed amount
    const extra = convert(addition.quantity, unit.name, existing.unit);
    result = result.map((entry) =>
      entry === existing
        ? { ...entry, quantity: round(entry.quantity + extra) }
        : entry,
    );
  }
  return result;
}

// removing from grocery list
export function removeFromList(
  list: GroceryItem[],
  names: string[],
): { list: GroceryItem[]; removed: GroceryItem[] } {
  const targets = names.map((name) => normalizeName(name));
  return {
    list: list.filter((entry) => !targets.includes(entry.name)),
    removed: list.filter((entry) => targets.includes(entry.name)),
  };
}

// display as plaintext
export function describeList(list: GroceryItem[]): string {
  if (list.length === 0) {
    return "The grocery list is empty.";
  }
  const lines = list.map(
    (entry) => `- ${entry.quantity} ${entry.unit} ${entry.name}`,
  );
  return ["Grocery list:", ...lines].join("\n");
}
