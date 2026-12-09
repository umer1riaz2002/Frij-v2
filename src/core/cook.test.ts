import { describe, it, expect } from "vitest";
import { cookRecipe } from "./cook.js";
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

//tests
describe("cookRecipe", () => {
  // convert and subtract
  it("subtracts an ingredient, converting units", () => {
    const result = cookRecipe(
      [milk],
      [{ name: "milk", quantity: 250, unit: "ml" }],
    );
    expect(result.items).toEqual([{ ...milk, quantity: 0.75 }]);
    expect(result.notes).toEqual(["milk: used 250 ml"]);
  });

  // sooner expiry
  it("takes from the soonest-expiring batch first", () => {
    const result = cookRecipe(
      [newerMilk, milk],
      [{ name: "milk", quantity: 1.5, unit: "l" }],
    );
    expect(result.items).toEqual([{ ...newerMilk, quantity: 1.5 }]);
  });

  // not enough
  it("uses what there is and reports the shortfall", () => {
    const result = cookRecipe(
      [eggs],
      [{ name: "eggs", quantity: 15, unit: "piece" }],
    );
    expect(result.items).toEqual([]);
    expect(result.notes).toEqual(["eggs: used 12 piece, 3 piece short"]);
  });

  // missing
  it("reports ingredients that aren't in the fridge", () => {
    const result = cookRecipe(
      [eggs],
      [{ name: "butter", quantity: 50, unit: "g" }],
    );
    expect(result.items).toEqual([eggs]);
    expect(result.notes).toEqual(["butter: not in the fridge"]);
  });

  // unitKind mismatch
  it("asks Claude to convert when units don't match", () => {
    const result = cookRecipe(
      [eggs],
      [{ name: "egg", quantity: 100, unit: "g" }],
    );
    expect(result.items).toEqual([eggs]);
    expect(result.notes).toEqual([
      "egg: the fridge has it in piece, not g. Convert the amount to piece (a best estimate) and call cook again for egg",
    ]);
  });

  // full recipe conversion, subtraction, report, saving.
  it("handles several ingredients in one go", () => {
    const result = cookRecipe(
      [milk, eggs],
      [
        { name: "milk", quantity: 1, unit: "cup" },
        { name: "egg", quantity: 2, unit: "pieces" },
      ],
    );
    expect(result.items).toEqual([
      { ...milk, quantity: 0.76 },
      { ...eggs, quantity: 10 },
    ]);
    expect(result.notes).toEqual(["milk: used 1 cup", "egg: used 2 piece"]);
  });
});
