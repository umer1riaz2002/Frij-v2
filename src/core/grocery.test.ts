import { describe, it, expect } from "vitest";
import {
  findMissing,
  addToList,
  removeFromList,
  describeList,
} from "./grocery.js";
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
  quantity: 0.5,
  expiresAt: "2026-12-20",
};

const flour: FridgeItem = {
  id: "7f79e5ef-223d-42eb-b721-f5c4e64bca8d",
  name: "flour",
  quantity: 1,
  unit: "kg",
  category: "pantry",
  addedAt: "2026-12-01",
};

describe("findMissing", () => {
  it("finds nothing when the fridge has enough", () => {
    const result = findMissing(
      [milk],
      [{ name: "milk", quantity: 250, unit: "ml" }],
    );
    expect(result).toEqual({ missing: [], unsure: [] });
  });

  it("finds only the amount that's short, in the recipe's unit", () => {
    const result = findMissing(
      [flour],
      [{ name: "flour", quantity: 1200, unit: "g" }],
    );
    expect(result.missing).toEqual([
      { name: "flour", quantity: 200, unit: "g" },
    ]);
  });

  it("adds up every batch before deciding", () => {
    const result = findMissing(
      [milk, newerMilk],
      [{ name: "milk", quantity: 2, unit: "l" }],
    );
    expect(result.missing).toEqual([
      { name: "milk", quantity: 0.5, unit: "l" },
    ]);
  });

  it("finds the full amount when it's not in the fridge", () => {
    const result = findMissing(
      [milk],
      [{ name: "eggs", quantity: 2, unit: "pieces" }],
    );
    expect(result.missing).toEqual([
      { name: "eggs", quantity: 2, unit: "piece" },
    ]);
  });

  it("flags items stored in another kind of unit", () => {
    const result = findMissing(
      [flour],
      [{ name: "flour", quantity: 2, unit: "cup" }],
    );
    expect(result).toEqual({ missing: [], unsure: ["flour"] });
  });
});

describe("addToList", () => {
  it("adds a new food with a clean name and unit", () => {
    const list = addToList([], [{ name: "Eggs", quantity: 6, unit: "pieces" }]);
    expect(list).toEqual([{ name: "egg", quantity: 6, unit: "piece" }]);
  });

  it("adds to an entry of the same food, in the list's unit", () => {
    const list = addToList(
      [{ name: "milk", quantity: 1, unit: "l" }],
      [{ name: "milk", quantity: 500, unit: "ml" }],
    );
    expect(list).toEqual([{ name: "milk", quantity: 1.5, unit: "l" }]);
  });

  it("keeps a different kind of unit as its own entry", () => {
    const list = addToList(
      [{ name: "flour", quantity: 500, unit: "g" }],
      [{ name: "flour", quantity: 2, unit: "cup" }],
    );
    expect(list).toHaveLength(2);
  });

  it("refuses an unknown unit", () => {
    expect(() =>
      addToList([], [{ name: "milk", quantity: 1, unit: "bucket" }]),
    ).toThrow('Unknown unit "bucket"');
  });
});

describe("removeFromList", () => {
  const list = [
    { name: "milk", quantity: 1, unit: "l" },
    { name: "egg", quantity: 6, unit: "piece" },
  ];

  it("removes a food by name, matching loosely", () => {
    const result = removeFromList(list, ["Eggs"]);
    expect(result.list).toEqual([{ name: "milk", quantity: 1, unit: "l" }]);
    expect(result.removed).toEqual([
      { name: "egg", quantity: 6, unit: "piece" },
    ]);
  });

  it("removes nothing when the name isn't on the list", () => {
    const result = removeFromList(list, ["butter"]);
    expect(result.list).toEqual(list);
    expect(result.removed).toEqual([]);
  });
});

describe("describeList", () => {
  it("says when the list is empty", () => {
    expect(describeList([])).toBe("The grocery list is empty.");
  });

  it("shows one line per entry", () => {
    expect(describeList([{ name: "milk", quantity: 1, unit: "l" }])).toBe(
      "Grocery list:\n- 1 l milk",
    );
  });
});
