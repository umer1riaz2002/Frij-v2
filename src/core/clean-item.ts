import { randomUUID } from "node:crypto";
import { format } from "date-fns";
import { FridgeItemSchema, type FridgeItem } from "./entities.js";
import { normalizeName } from "./normalize.js";
import { findUnit } from "./units.js";

// data Claude sends to add entries
export type ItemInput = {
  name: string;
  quantity: number;
  unit: string;
  category: FridgeItem["category"]; // category list from fridge items
  size?: FridgeItem["size"]; // same list from fridgeitems
  expiresAt?: string | undefined; // optional
};

// clean up input to match valid fridge entry
export function cleanItem(input: ItemInput, today: Date): FridgeItem {
  // convert aliases "litres" -> "l"
  const unit = findUnit(input.unit);
  // unknown unit
  if (unit === undefined) {
    throw new Error(`Unknown unit "${input.unit}"`);
  }
  // fill other parts
  return FridgeItemSchema.parse({
    ...input,
    id: randomUUID(),
    name: normalizeName(input.name),
    unit: unit.name,
    addedAt: format(today, "yyyy-MM-dd"),
  });
}
