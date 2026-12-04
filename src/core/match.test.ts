import { describe, it, expect } from "vitest";
import { findMatch } from "./match";
import type { FridgeItem } from "./entities";

const fridge: FridgeItem[] = [
  {
    id: "7f79e5ef-223d-42eb-b721-f5c4e64bca8d",
    name: "egg",
    quantity: 12,
    unit: "piece",
    category: "eggs",
    addedAt: "2026-12-01",
  },
  {
    id: "2c1f6a3e-8b4d-4e2a-9f1b-3d5c7e9a1b2c",
    name: "green onion",
    quantity: 1,
    unit: "piece",
    category: "produce",
    addedAt: "2026-12-01",
  },
  {
    id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
    name: "milk",
    quantity: 2,
    unit: "l",
    category: "dairy",
    addedAt: "2026-12-02",
  },
  {
    id: "4d3c2b1a-0f9e-4d8c-b7a6-5f4e3d2c1b0a",
    name: "milk",
    quantity: 1,
    unit: "piece",
    category: "dairy",
    addedAt: "2026-12-03",
  },
];

describe("findMatch", () => {
  it("matches plural to singular", () => {
    const result = findMatch("Eggs", fridge);
    expect(result).toHaveLength(1);
    expect(result[0]?.name).toBe("egg");
  });

  it("ignores whitespace and capitals", () => {
    const result = findMatch("  EGGS  ", fridge);
    expect(result).toHaveLength(1);
    expect(result[0]?.name).toBe("egg");
  });

  it("does not match onion to green onion", () => {
    expect(findMatch("onion", fridge)).toEqual([]);
  });

  it("does not match green onion to onion", () => {
    const onionOnly: FridgeItem[] = [
      {
        id: "1b2c3d4e-5f6a-4b7c-8d9e-0f1a2b3c4d5e",
        name: "onion",
        quantity: 3,
        unit: "piece",
        category: "produce",
        addedAt: "2026-12-01",
      },
    ];
    expect(findMatch("green onion", onionOnly)).toEqual([]);
  });

  it("returns every row with the same name", () => {
    expect(findMatch("milk", fridge)).toHaveLength(2);
  });

  it("returns an empty list when nothing matches", () => {
    expect(findMatch("butter", fridge)).toEqual([]);
  });

  it("returns an empty list for an empty fridge", () => {
    expect(findMatch("eggs", [])).toEqual([]);
  });

  it("returns an empty list for a blank search", () => {
    expect(findMatch("   ", fridge)).toEqual([]);
  });
});
