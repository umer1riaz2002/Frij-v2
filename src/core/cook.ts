import type { FridgeItem, RecipeIngredient } from "./entities.js";
import { findMatch } from "./match.js";
import { findUnit } from "./units.js";

// round 2 decimals
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

// subtract ingredient, sorted soonest expiring
function useIngredient(
  items: FridgeItem[],
  ingredient: RecipeIngredient,
): { items: FridgeItem[]; note: string } {
  const { name, quantity } = ingredient;
  const unit = findUnit(ingredient.unit);
  if (unit === undefined) {
    return { items, note: `${name}: unknown unit "${ingredient.unit}"` };
  }

  // batch same name && unitKind
  const batches = findMatch(name, items)
    .filter((batch) => findUnit(batch.unit)?.kind === unit.kind)
    // soonest expiry first, undated last
    .toSorted((a, b) =>
      (a.expiresAt ?? "9999").localeCompare(b.expiresAt ?? "9999"),
    );
  // missing item or unitKind mismatch
  if (batches.length === 0) {
    const other = findMatch(name, items)[0];
    // missing item
    if (other === undefined) {
      return { items, note: `${name}: not in the fridge` };
    }
    // present as different unitKind
    return {
      items,
      note: `${name}: the fridge has it in ${other.unit}, not ${unit.name}. Convert the amount to ${other.unit} (a best estimate) and call cook again for ${name}`,
    };
  }

  // required quantity
  let needed = quantity * unit.baseAmount;
  const changed = new Map<string, number>();

  for (const batch of batches) {
    if (needed <= 0) {
      break;
    }
    const batchBase = findUnit(batch.unit)?.baseAmount ?? 1;
    const take = Math.min(needed, batch.quantity * batchBase);
    needed -= take;
    changed.set(batch.id, round(batch.quantity - take / batchBase));
  }

  // save new quantities
  const updated = items
    .map((item) => {
      const newQuantity = changed.get(item.id);
      return newQuantity === undefined
        ? item
        : { ...item, quantity: newQuantity };
    })
    .filter((item) => item.quantity > 0);

  // report used/short items
  const used = round(quantity - needed / unit.baseAmount);
  const short = round(needed / unit.baseAmount);
  const note =
    short > 0
      ? `${name}: used ${used} ${unit.name}, ${short} ${unit.name} short`
      : `${name}: used ${used} ${unit.name}`;
  return { items: updated, note };
}

// subtract used ingredients from fridge
export function cookRecipe(
  items: FridgeItem[],
  ingredients: RecipeIngredient[],
): { items: FridgeItem[]; notes: string[] } {
  let current = items;
  const notes: string[] = [];
  for (const ingredient of ingredients) {
    const result = useIngredient(current, ingredient);
    current = result.items;
    notes.push(result.note);
  }
  return { items: current, notes };
}
