import { describe, it, expect } from "vitest";
import { removeItem } from "./remove.js";
import type { FridgeItem } from "./entities.js";

// fridge items
const milk: FridgeItem = {
  id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
  name: "milk",
  quantity: 1,
  unit: "l",
  category: "dairy",
  addedAt: "2026-12-01",
  expiresAt: "2026-12-09",
};

const newerMilk: FridgeItem = {
  ...milk,
  id: "4d3c2b1a-0f9e-4d8c-b7a6-5f4e3d2c1b0a",
  quantity: 2,
  expiresAt: "2026-12-20",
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
describe("removeItem", () => {
  // remove all entries of item
  it("removes every batch of an item", () => {
    const result = removeItem([milk, eggs, newerMilk], "milk");
    expect(result.remaining).toEqual([eggs]);
    expect(result.removed).toEqual([milk, newerMilk]);
  });

  // remove name normalize
  it("matches the name loosely", () => {
    const result = removeItem([milk, eggs], "  Eggs ");
    expect(result.remaining).toEqual([milk]);
  });

  // specific date remove
  it("removes only the batch with the given expiry date", () => {
    const result = removeItem([milk, newerMilk], "milk", "2026-12-09");
    expect(result.remaining).toEqual([newerMilk]);
    expect(result.removed).toEqual([milk]);
  });

  // missing item remove
  it("removes nothing when the item isn't there", () => {
    const result = removeItem([milk, eggs], "butter");
    expect(result.remaining).toEqual([milk, eggs]);
    expect(result.removed).toEqual([]);
  });
});
