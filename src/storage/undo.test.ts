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
};

const eggs: FridgeItem = {
  id: "7f79e5ef-223d-42eb-b721-f5c4e64bca8d",
  name: "egg",
  quantity: 6,
  unit: "piece",
  category: "eggs",
  addedAt: "2026-12-01",
};

// tests
describe("FridgeStore undo", () => {
  // undo tp last snapshot
  it("goes back to the fridge before the last save", () => {
    const store = new FridgeStore(":memory:");
    store.save([milk]);
    store.save([milk, eggs]);
    expect(store.undo()).toBe(true);
    expect(store.load()).toEqual([milk]);
  });

  // undo multiple saves
  it("undoes several saves in a row", () => {
    const store = new FridgeStore(":memory:");
    store.save([milk]);
    store.save([eggs]);
    store.save([]);
    store.undo();
    store.undo();
    expect(store.load()).toEqual([milk]);
  });

  // empty undo
  it("returns false when there is nothing to undo", () => {
    const store = new FridgeStore(":memory:");
    expect(store.undo()).toBe(false);
    expect(store.load()).toEqual([]);
  });

  // undo to empty fridge save
  it("undoing the first save gives an empty fridge", () => {
    const store = new FridgeStore(":memory:");
    store.save([milk]);
    store.undo();
    expect(store.load()).toEqual([]);
  });

  // undo limit check 20
  it("keeps only the last 20 snapshots", () => {
    const store = new FridgeStore(":memory:");
    for (let i = 1; i <= 25; i++) {
      store.save([{ ...milk, quantity: i }]);
    }
    for (let i = 0; i < 20; i++) {
      expect(store.undo()).toBe(true);
    }
    expect(store.undo()).toBe(false);
    expect(store.load()[0]?.quantity).toBe(5);
  });
});
