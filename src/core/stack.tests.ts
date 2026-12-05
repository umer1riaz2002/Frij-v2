import { describe, it, expect } from "vitest";
import { addItem } from "./stack.js";
import type { FridgeItem } from "./entities.js";

const milk: FridgeItem = {
  id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
  name: "milk",
  quantity: 1,
  unit: "l",
  category: "dairy",
  addedAt: "2026-12-01",
  expiresAt: "2026-12-08",
};

const eggs: FridgeItem = {
  id: "7f79e5ef-223d-42eb-b721-f5c4e64bca8d",
  name: "egg",
  quantity: 6,
  unit: "piece",
  category: "eggs",
  addedAt: "2026-12-01",
  size: "medium",
};

const NEW_ID = "4d3c2b1a-0f9e-4d8c-b7a6-5f4e3d2c1b0a";

// test cases
// stack same unit items
describe("addItem", () => {
  it("stacks the same item in the same unit", () => {
    const result = addItem([eggs], { ...eggs, id: NEW_ID });
    expect(result).toHaveLength(1); // list len
    expect(result[0]?.quantity).toBe(12);
  });
  // stack different unit items by converting units
  it("converts the new amount into the existing unit", () => {
    const result = addItem([milk], {
      ...milk,
      id: NEW_ID,
      quantity: 500,
      unit: "ml",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.quantity).toBe(1.5);
    expect(result[0]?.unit).toBe("l");
  });

  // rouund result 2dm
  it("rounds the total to 2 decimals", () => {
    const result = addItem([{ ...milk, quantity: 0.1 }], {
      ...milk,
      id: NEW_ID,
      quantity: 200,
      unit: "ml",
    });
    expect(result[0]?.quantity).toBe(0.3);
  });

  // dont stack different unit kinds
  it("keeps different kinds of unit separate", () => {
    const result = addItem([milk], { ...milk, id: NEW_ID, unit: "piece" });
    expect(result).toHaveLength(2);
  });
  // dont stack different size
  it("keeps different sizes separate", () => {
    const result = addItem([eggs], { ...eggs, id: NEW_ID, size: "large" });
    expect(result).toHaveLength(2);
  });
  // dont stack different expiry dates
  it("keeps different expiry dates separate", () => {
    const result = addItem([milk], {
      ...milk,
      id: NEW_ID,
      expiresAt: "2026-12-15",
    });
    expect(result).toHaveLength(2);
  });
  // stack with same expiry date
  it("stacks two items with no expiry date", () => {
    const result = addItem([eggs], { ...eggs, id: NEW_ID });
    expect(result).toHaveLength(1);
  });
  // dont stack empty expiry and valid expiry
  it("keeps a dated item separate from an undated one", () => {
    const result = addItem([{ ...milk, expiresAt: undefined }], {
      ...milk,
      id: NEW_ID,
    });
    expect(result).toHaveLength(2);
  });
  // add new row to list of item
  it("adds a new item at the end when nothing matches", () => {
    const result = addItem([milk], eggs);
    expect(result).toHaveLength(2);
    expect(result[1]?.name).toBe("egg");
  });
  // list remain unchanged for undo feature
  it("does not change the original list", () => {
    const fridge = [milk];
    addItem(fridge, { ...milk, id: NEW_ID, quantity: 500, unit: "ml" });
    expect(fridge).toHaveLength(1);
    expect(fridge[0]?.quantity).toBe(1);
  });
});
