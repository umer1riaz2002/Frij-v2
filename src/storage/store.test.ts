import { describe, it, expect } from "vitest";
import { FridgeStore } from "./store";
import type { FridgeItem } from "../core/entities";

// fridge items
const milk: FridgeItem = {
  id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
  name: "milk",
  quantity: 1.5,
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

// tests
describe("FridgeStore", () => {
  // create empty fridge
  it("starts with an empty fridge", () => {
    const store = new FridgeStore(":memory:");
    expect(store.load()).toEqual([]);
  });

  // save and load
  it("saves items and loads them back", () => {
    const store = new FridgeStore(":memory:");
    store.save([milk, eggs]);
    const loaded = store.load();
    expect(loaded).toHaveLength(2);
    expect(loaded).toContainEqual(milk);
    expect(loaded).toContainEqual(eggs);
  });

  // leave out empty optional fields
  it("leaves out fields that were never set", () => {
    const store = new FridgeStore(":memory:");
    store.save([eggs]);
    expect(store.load()[0]).not.toHaveProperty("expiresAt");
  });

  // replace fridge data every iteration
  it("replaces the old fridge on each save", () => {
    const store = new FridgeStore(":memory:");
    store.save([milk]);
    store.save([eggs]);
    expect(store.load()).toEqual([eggs]);
  });

  // empty fridge on empty list
  it("empties the fridge when saving an empty list", () => {
    const store = new FridgeStore(":memory:");
    store.save([milk]);
    store.save([]);
    expect(store.load()).toEqual([]);
  });

  // reject invalid entries
  it("rejects an invalid item and keeps the old fridge", () => {
    const store = new FridgeStore(":memory:");
    store.save([milk]);
    expect(() => store.save([{ ...eggs, quantity: -1 }])).toThrow();
    expect(store.load()).toEqual([milk]);
  });
  // revert to last save if fail mid processing
  it("reverts the whole save if database rejects it halfway", () => {
    const store = new FridgeStore(":memory:");
    store.save([milk]);
    expect(() => store.save([eggs, eggs])).toThrow();
    expect(store.load()).toEqual([milk]);
  });
  // conversion rates
  // check no rate saved
  it("has no rate before one is saved", () => {
    const store = new FridgeStore(":memory:");
    expect(store.getRate("flour", "cup", "grams")).toBeUndefined();
  });
  // save a rate
  it("saves a rate and reads it back", () => {
    const store = new FridgeStore(":memory:");
    store.saveRate("flour", "cup", "grams", 125);
    expect(store.getRate("flour", "cup", "grams")).toBe(125);
  });
  // unique rate for different units
  it("keeps rates for different units apart", () => {
    const store = new FridgeStore(":memory:");
    store.saveRate("flour", "cup", "grams", 125);
    expect(store.getRate("flour", "tbsp", "grams")).toBeUndefined();
    expect(store.getRate("sugar", "cup", "grams")).toBeUndefined();
  });
  // change outdated rate
  it("replaces an older rate for the same food and units", () => {
    const store = new FridgeStore(":memory:");
    store.saveRate("flour", "cup", "grams", 125);
    store.saveRate("flour", "cup", "grams", 120);
    expect(store.getRate("flour", "cup", "grams")).toBe(120);
  });
  // rate survives fridge save and undo
  it("leaves rates alone when the fridge is saved or undone", () => {
    const store = new FridgeStore(":memory:");
    store.saveRate("flour", "cup", "grams", 125);
    store.save([milk]);
    store.undo();
    expect(store.getRate("flour", "cup", "grams")).toBe(125);
  });
    // create empty list
  it("starts with an empty grocery list", () => {
    const store = new FridgeStore(":memory:");
    expect(store.loadGroceries()).toEqual([]);
  });
    // save and load
  it("saves the grocery list and loads it back", () => {
    const store = new FridgeStore(":memory:");
    const list = [
      { name: "butter", quantity: 200, unit: "g" },
      { name: "egg", quantity: 6, unit: "piece" },
    ];
    store.saveGroceries(list);
    expect(store.loadGroceries()).toEqual(list);
  });
    // undo operation doesnt apply on grocery list
  it("keeps the grocery list apart from the fridge", () => {
    const store = new FridgeStore(":memory:");
    store.saveGroceries([{ name: "butter", quantity: 200, unit: "g" }]);
    store.save([milk]);
    store.undo();
    expect(store.load()).toEqual([]);
    expect(store.loadGroceries()).toHaveLength(1);
  });
});
