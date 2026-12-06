import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { fridgeItems } from "./tables";
import { describe, it, expect } from "vitest";

// create in memory database
function makeDb() {
  const db = drizzle(new Database(":memory:"));
  // migrate files from drizzle folder
  migrate(db, { migrationsFolder: "drizzle" });
  return db;
}
//fridge item
const milk = {
  id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
  name: "milk",
  category: "dairy" as const,
  quantity: 1.5,
  unit: "l",
  addedAt: "2026-12-01",
};

//tests
describe("fridge_items table", () => {
  // save milk and read
  it("saves an item and reads it back", () => {
    const db = makeDb();
    db.insert(fridgeItems).values(milk).run();
    const rows = db.select().from(fridgeItems).all();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.name).toBe("milk");
    expect(rows[0]?.quantity).toBe(1.5);
  });
  // read missing expiry date
  it("reads a missing expiry date back as null", () => {
    const db = makeDb();
    db.insert(fridgeItems).values(milk).run();
    const rows = db.select().from(fridgeItems).all();
    expect(rows[0]?.expiresAt).toBeNull();
  });
  // reject same UUID for 2 separate items
  it("rejects two items with the same id", () => {
    const db = makeDb();
    db.insert(fridgeItems).values(milk).run();
    expect(() => db.insert(fridgeItems).values(milk).run()).toThrow();
  });
});
