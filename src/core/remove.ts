import type { FridgeItem } from "./entities.js";
import { findMatch } from "./match.js";

// remove item
export function removeItem(
  items: FridgeItem[],
  name: string,
  expiresAt?: string, // optional: pick one batch
): { remaining: FridgeItem[]; removed: FridgeItem[] } {
  // name normalization
  const removed = findMatch(name, items).filter(
    (item) => expiresAt === undefined || item.expiresAt === expiresAt,
  );
  // keep remaining
  const remaining = items.filter((item) => !removed.includes(item));
  return { remaining, removed };
}
