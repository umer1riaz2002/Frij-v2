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
});
