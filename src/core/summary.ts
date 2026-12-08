import { differenceInCalendarDays, parseISO } from "date-fns";
import type { FridgeItem } from "./entities.js";

// convert expiry into contextual sentences
function describeExpiry(expiresAt: string | undefined, today: Date): string {
  if (expiresAt === undefined) {
    return "no expiry date";
  }
  const days = differenceInCalendarDays(parseISO(expiresAt), today);
  if (days < 0) {
    return `expired ${expiresAt} (${-days} ${days === -1 ? "day" : "days"} ago)`;
  }
  if (days === 0) {
    return `expires ${expiresAt} (today)`;
  }
  return `expires ${expiresAt} (in ${days} ${days === 1 ? "day" : "days"})`;
}

// display one batch as line
function describeBatch(item: FridgeItem, today: Date): string {
  const size = item.size === undefined ? "" : ` (${item.size})`;
  return `${item.quantity} ${item.unit}${size}, ${describeExpiry(item.expiresAt, today)}`;
}

// fridge db summary list
export function summarizeFridge(items: FridgeItem[], today: Date): string {
  if (items.length === 0) {
    return "The fridge is empty.";
  }
  const groups = Object.groupBy(items, (item) => item.name);
  const lines: string[] = [];
  for (const [name, batches = []] of Object.entries(groups)) {
    // soonest date first
    const sorted = batches.toSorted((a, b) =>
      (a.expiresAt ?? "9999").localeCompare(b.expiresAt ?? "9999"),
    );
    const first = sorted[0];
    // when only one batch
    if (sorted.length === 1 && first !== undefined) {
      lines.push(`${name}: ${describeBatch(first, today)}`);
      continue;
    }
    // add batches when same unit kind
    const sameUnit = sorted.every((batch) => batch.unit === first?.unit);
    if (sameUnit && first !== undefined) {
      const total = sorted.reduce((sum, batch) => sum + batch.quantity, 0);
      lines.push(
        `${name}: ${Math.round(total * 100) / 100} ${first.unit} total`,
      );
    } else {
      lines.push(`${name}:`);
    }
    for (const batch of sorted) {
      lines.push(`  - ${describeBatch(batch, today)}`);
    }
  }
  return lines.join("\n");
}
