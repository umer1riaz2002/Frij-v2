import { describe, it, expect } from "vitest";
import { summarizeFridge } from "./summary";
import type { FridgeItem } from "./entities";

//dated
const today = new Date(2026, 11, 8); // 8 December 2026 (months count from 0)

//fridge items
const milk: FridgeItem = {
  id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
  name: "milk",
  quantity: 1,
  unit: "l",
  category: "dairy",
  addedAt: "2026-12-01",
  expiresAt: "2026-12-09",
};

const eggs: FridgeItem = {
  id: "7f79e5ef-223d-42eb-b721-f5c4e64bca8d",
  name: "egg",
  quantity: 12,
  unit: "piece",
  category: "eggs",
  addedAt: "2026-12-01",
  size: "medium",
};

const NEW_ID = "4d3c2b1a-0f9e-4d8c-b7a6-5f4e3d2c1b0a";

// tests
describe("summarizeFridge", () => {
  // empty fridge
  it("says when the fridge is empty", () => {
    expect(summarizeFridge([], today)).toBe("The fridge is empty.");
  });

  // items batched on one line
  it("shows a single item on one line", () => {
    expect(summarizeFridge([eggs], today)).toBe(
      "egg: 12 piece (medium), no expiry date",
    );
  });

  // batch together multiple inserts of same items
  it("totals batches in the same unit, soonest expiry first", () => {
    const newerMilk = {
      ...milk,
      id: NEW_ID,
      quantity: 2,
      expiresAt: "2026-12-20",
    };
    expect(summarizeFridge([newerMilk, milk], today)).toBe(
      [
        "milk: 3 l total",
        "  - 1 l, expires 2026-12-09 (in 1 day)",
        "  - 2 l, expires 2026-12-20 (in 12 days)",
      ].join("\n"),
    );
  });

  // different unit totalling
  it("skips the total when units differ", () => {
    const milkBottle = {
      ...milk,
      id: NEW_ID,
      unit: "piece",
      expiresAt: "2026-12-20",
    };
    const summary = summarizeFridge([milk, milkBottle], today);
    expect(summary.split("\n")[0]).toBe("milk:");
  });

  // expired items
  it("marks expired items", () => {
    const oldMilk = { ...milk, expiresAt: "2026-12-06" };
    expect(summarizeFridge([oldMilk], today)).toBe(
      "milk: 1 l, expired 2026-12-06 (2 days ago)",
    );
  });

  // expiring today
  it("marks items that expire today", () => {
    const todayMilk = { ...milk, expiresAt: "2026-12-08" };
    expect(summarizeFridge([todayMilk], today)).toBe(
      "milk: 1 l, expires 2026-12-08 (today)",
    );
  });
});
