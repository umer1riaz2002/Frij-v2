import { cleanItem } from "./clean-item.js";
import { describe, it, expect } from "vitest";

const today = new Date(2026, 11, 8);

//tests
describe("cleanItem", () => {
  // fill id, date, normalize name
  it("cleans the name and unit, and fills in id and date", () => {
    const item = cleanItem(
      { name: "  Large Eggs ", quantity: 12, unit: "Pieces", category: "eggs" },
      today,
    );
    expect(item).toMatchObject({
      name: "large egg",
      quantity: 12,
      unit: "piece",
      category: "eggs",
      addedAt: "2026-12-08",
    });
    expect(item.id).toHaveLength(36); // uuids are 36 chars long
  });

  // save optional fields
  it("keeps size and expiry date when given", () => {
    const item = cleanItem(
      {
        name: "milk",
        quantity: 2,
        unit: "litres",
        category: "dairy",
        size: "large",
        expiresAt: "2026-12-20",
      },
      today,
    );
    expect(item.unit).toBe("l");
    expect(item.size).toBe("large");
    expect(item.expiresAt).toBe("2026-12-20");
  });

  // unknown unit
  it("refuses an unknown unit", () => {
    expect(() =>
      cleanItem(
        { name: "milk", quantity: 1, unit: "bucket", category: "dairy" },
        today,
      ),
    ).toThrow('Unknown unit "bucket"');
  });

  // invalid quantity
  it("refuses a quantity of zero", () => {
    expect(() =>
      cleanItem(
        { name: "milk", quantity: 0, unit: "l", category: "dairy" },
        today,
      ),
    ).toThrow();
  });

  // uuid never repeats
  it("gives each item a different id", () => {
    const input = {
      name: "milk",
      quantity: 1,
      unit: "l",
      category: "dairy",
    } as const;
    expect(cleanItem(input, today).id).not.toBe(cleanItem(input, today).id);
  });
});
