import { describe, it, expect } from "vitest";
import { mismatchedKind, convertedIngredient } from "./unit-mismatch.js";
import type { FridgeItem } from "./entities.js";

// fridge items

const flour: FridgeItem = {
  id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
  name: "flour",
  quantity: 1,
  unit: "kg",
  category: "pantry",
  addedAt: "2026-12-01",
};

const eggs: FridgeItem = {
  id: "7f79e5ef-223d-42eb-b721-f5c4e64bca8d",
  name: "egg",
  quantity: 12,
  unit: "piece",
  category: "eggs",
  addedAt: "2026-12-01",
};
// tests
describe("mismatchedKind", () => {
  // convert to fridge unit
  it("gives the fridge's kind when the recipe uses another kind", () => {
    const cups = { name: "flour", quantity: 2, unit: "cup" };
    expect(mismatchedKind(cups, [flour, eggs])).toBe("weight");
  });
  // passes when same kind
  it("is undefined when the kinds already match", () => {
    const grams = { name: "flour", quantity: 200, unit: "g" };
    expect(mismatchedKind(grams, [flour])).toBeUndefined();
  });
  // invalid ingredient
  it("is undefined when the food isn't in the fridge", () => {
    const butter = { name: "butter", quantity: 1, unit: "cup" };
    expect(mismatchedKind(butter, [flour, eggs])).toBeUndefined();
  });
  // name normalization
  it("matches the name loosely", () => {
    const grams = { name: "Eggs", quantity: 100, unit: "g" };
    expect(mismatchedKind(grams, [eggs])).toBe("count");
  });
});

// post convert tests
describe("convertedIngredient", () => {
  // 2 decimal place check
  it("keeps weights to 2 decimals", () => {
    expect(convertedIngredient("flour", 312.456, "weight")).toEqual({
      name: "flour",
      quantity: 312.46,
      unit: "g",
    });
  });
  // rounding
  it("rounds pieces to the nearest half", () => {
    expect(convertedIngredient("egg", 2.27, "count")).toEqual({
      name: "egg",
      quantity: 2.5,
      unit: "piece",
    });
  });
  // non zero
  it("never rounds pieces down to zero", () => {
    expect(convertedIngredient("garlic", 0.1, "count").quantity).toBe(0.5);
  });
});
