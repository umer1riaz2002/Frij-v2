import { normalizeName } from "./normalize.js";
import type { FridgeItem } from "./entities.js";

//match item name to fridge list
export function findMatch(name: string, items: FridgeItem[]): FridgeItem[] {
  const target = normalizeName(name);
  if (target === "") {
    return [];
  }
  return items.filter((item) => normalizeName(item.name) === target);
}
