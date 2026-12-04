import { FridgeItemSchema, RecipeIngredientSchema } from "./entities";
import { describe, it, expect } from "vitest";

// test data for fridge item shchema
const validItem = {
  id: "7f79e5ef-223d-42eb-b721-f5c4e64bca8d",
  name: "Onion",
  quantity: 5,
  unit: "kg",
  category: "produce",
  addedAt: "2026-12-01",
  expiresAt: "2026-12-13",
  size: "medium",
};

//test data for recipe ingredient schema
const validIngredient = {
  name: "eggs",
  quantity: 6,
  unit: "piece",
  size: "medium",
};

// run tests for fridge items
//success cases
describe("FridgeItemSchema", () => {
  it("accepts a valid fridge item", () => {
    const result = FridgeItemSchema.safeParse(validItem);
    expect(result.success).toBe(true);
  });
  // no expiry date
  it("accepts an empty expiry date for an item", () => {
    const result = FridgeItemSchema.safeParse({
      ...validItem,
      expiresAt: undefined,
    });
    expect(result.success).toBe(true);
  });
  // failure cases
  // negative quantity
  it("rejects a negative quantity item", () => {
    const result = FridgeItemSchema.safeParse({ ...validItem, quantity: -2 });
    expect(result.success).toBe(false);
  });

  // 0 quantity
  it("rejects a zero quantity item", () => {
    const result = FridgeItemSchema.safeParse({ ...validItem, quantity: 0 });
    expect(result.success).toBe(false);
  });
  // empty name
  it("rejects an empty name item", () => {
    const result = FridgeItemSchema.safeParse({ ...validItem, name: "" });
    expect(result.success).toBe(false);
  });
  // incorrect id
  it("rejects a non-UUID item id", () => {
    const result = FridgeItemSchema.safeParse({ ...validItem, id: "xyz" });
    expect(result.success).toBe(false);
  });
  // empty unit
  it("rejects an empty unit item", () => {
    const result = FridgeItemSchema.safeParse({ ...validItem, unit: "" });
    expect(result.success).toBe(false);
  });
  // invalid expiry format
  it("rejects an invalid expiry date for an item", () => {
    const result = FridgeItemSchema.safeParse({
      ...validItem,
      expiresAt: "today",
    });
    expect(result.success).toBe(false);
  });
  // un-listed size descriptor
  it("rejects an invalid item size", () => {
    const result = FridgeItemSchema.safeParse({ ...validItem, size: "tiny" });
    expect(result.success).toBe(false);
  });
  // unknown unit
  it("rejects an unknown unit item", () => {
    const result = FridgeItemSchema.safeParse({
      ...validItem,
      unit: "buckets",
    });
    expect(result.success).toBe(false);
  });
  //reject unknown category
  it("rejects an unknown category item", () => {
    const result = FridgeItemSchema.safeParse({
      ...validItem,
      category: "technology",
    });
    expect(result.success).toBe(false);
  });
});

// run tests for recipe ingredients
//success cases
describe("RecipeIngredientSchema", () => {
  it("accepts a valid recipe ingredient", () => {
    const result = RecipeIngredientSchema.safeParse(validIngredient);
    expect(result.success).toBe(true);
  });
  // no size
  it("accepts an ingredient with no size descriptor", () => {
    const result = RecipeIngredientSchema.safeParse({
      ...validIngredient,
      size: undefined,
    });
    expect(result.success).toBe(true);
  });
  // failure cases
  // negatve quantity
  it("rejects a negative quantity ingredient", () => {
    const result = RecipeIngredientSchema.safeParse({
      ...validIngredient,
      quantity: -3,
    });
    expect(result.success).toBe(false);
  });
  // zero quantity
  it("rejects a zero quantity ingredient", () => {
    const result = RecipeIngredientSchema.safeParse({
      ...validIngredient,
      quantity: 0,
    });
    expect(result.success).toBe(false);
  });
  // quantity as string
  it("rejects a quantity listed as text ingredient", () => {
    const result = RecipeIngredientSchema.safeParse({
      ...validIngredient,
      quantity: "12",
    });
    expect(result.success).toBe(false);
  });
  // un-listed size descriptor
  it("rejects an invalid ingredient size", () => {
    const result = RecipeIngredientSchema.safeParse({
      ...validIngredient,
      size: "tiny",
    });
    expect(result.success).toBe(false);
  });
  // unknown unit
  it("rejects an unknown unit item", () => {
    const result = RecipeIngredientSchema.safeParse({
      ...validIngredient,
      unit: "buckets",
    });
    expect(result.success).toBe(false);
  });
});
