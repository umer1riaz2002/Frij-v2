import type { FridgeItem } from "./entities.js";
import { findMatch } from "./match.js";
import { findUnit } from "./units.js";
import { convert } from "./convert.js";

// add new item to fridge, stacking it if possible
export function addItem(
  items: FridgeItem[],
  newItem: FridgeItem,
): FridgeItem[] {
  const newKind = findUnit(newItem.unit)?.kind;

  const stackable = findMatch(newItem.name, items).find(
    (row) =>
      findUnit(row.unit)?.kind === newKind &&
      row.size === newItem.size &&
      row.expiresAt === newItem.expiresAt,
  );

  if (stackable === undefined) {
    return [...items, newItem];
  }

  const amount = convert(newItem.quantity, newItem.unit, stackable.unit);
  const total = Math.round((stackable.quantity + amount) * 100) / 100;

  const updated: FridgeItem = { ...stackable, quantity: total };

  return items.map((row) => (row.id === stackable.id ? updated : row));
}
