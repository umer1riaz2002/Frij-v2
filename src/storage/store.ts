import Database from "better-sqlite3";
import {
  drizzle,
  type BetterSQLite3Database,
} from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { fileURLToPath } from "node:url";
import * as z from "zod";
import {
  FridgeItemSchema,
  GroceryItemSchema,
  type FridgeItem,
  type GroceryItem,
} from "../core/entities.js";
import { and, desc, eq, lt } from "drizzle-orm";
import {
  conversionRates,
  fridgeHistory,
  fridgeItems,
  groceryItems,
} from "./tables.js";

// file path for drizzle
const MIGRATIONS_FOLDER = fileURLToPath(
  new URL("../../drizzle", import.meta.url),
);

// snapshot limit for undo
const HISTORY_LIMIT = 20;

// fridge store class
export class FridgeStore {
  // store connection on object
  private db: BetterSQLite3Database;

  // create db and run migrations
  constructor(path: string) {
    this.db = drizzle(new Database(path));
    migrate(this.db, { migrationsFolder: MIGRATIONS_FOLDER });
  }

  // read entries from db
  load(): FridgeItem[] {
    const rows = this.db.select().from(fridgeItems).all();
    return rows.map((row) => {
      // drop null fields
      const filled = Object.fromEntries(
        Object.entries(row).filter(([, value]) => value !== null), // row -> name, value
      );
      //check valid fridge item
      return FridgeItemSchema.parse(filled);
    });
  }

  // write entries after snapshot
  save(items: FridgeItem[]): void {
    // check invalid items
    const checked = items.map((item) => FridgeItemSchema.parse(item));
    // snapshot, del rows, write new
    this.db.transaction(() => {
      this.db
        .insert(fridgeHistory)
        .values({
          savedAt: new Date().toISOString(),
          items: JSON.stringify(this.load()),
        })
        .run();
      this.replaceItems(checked);
      this.trimHistory();
    });
  }

  // revert to last save
  undo(): boolean {
    const latest = this.db
      .select()
      .from(fridgeHistory)
      .orderBy(desc(fridgeHistory.id))
      .limit(1)
      .get();
    // nothing to undo
    if (latest === undefined) {
      return false;
    }
    // revert saved text back into valid fridge items
    const items = z.array(FridgeItemSchema).parse(JSON.parse(latest.items));
    // restore snapshot and remove from history
    this.db.transaction(() => {
      this.replaceItems(items);
      this.db
        .delete(fridgeHistory)
        .where(eq(fridgeHistory.id, latest.id))
        .run();
    });
    return true;
  }

  // an already saved conversion rate
  getRate(food: string, fromUnit: string, toUnit: string): number | undefined {
    const row = this.db
      .select({ rate: conversionRates.rate })
      .from(conversionRates)
      .where(
        and(
          eq(conversionRates.food, food),
          eq(conversionRates.fromUnit, fromUnit),
          eq(conversionRates.toUnit, toUnit),
        ),
      )
      .get();
    return row?.rate;
  }

  // saving a conversion rate
  saveRate(food: string, fromUnit: string, toUnit: string, rate: number): void {
    const savedAt = new Date().toISOString();
    this.db
      .insert(conversionRates)
      .values({ food, fromUnit, toUnit, rate, savedAt })
      .onConflictDoUpdate({
        target: [
          conversionRates.food,
          conversionRates.fromUnit,
          conversionRates.toUnit,
        ],
        set: { rate, savedAt },
      })
      .run();
  }
  
    // read the grocery list
  loadGroceries(): GroceryItem[] {
    const rows = this.db.select().from(groceryItems).all();
    return rows.map((row) => GroceryItemSchema.parse(row));
  }

  // replace the grocery list (checked first, all or nothing)
  saveGroceries(list: GroceryItem[]): void {
    const checked = list.map((item) => GroceryItemSchema.parse(item));
    this.db.transaction(() => {
      this.db.delete(groceryItems).run();
      if (checked.length > 0) {
        this.db.insert(groceryItems).values(checked).run();
      }
    });
  }

  // del rows, insert new list
  private replaceItems(items: FridgeItem[]): void {
    this.db.delete(fridgeItems).run();
    if (items.length > 0) {
      this.db.insert(fridgeItems).values(items).run();
    }
  }

  // keep only newest 20 snapshots
  private trimHistory(): void {
    const oldestKept = this.db
      .select({ id: fridgeHistory.id })
      .from(fridgeHistory)
      .orderBy(desc(fridgeHistory.id))
      .limit(1)
      .offset(HISTORY_LIMIT - 1)
      .get();
    if (oldestKept !== undefined) {
      this.db
        .delete(fridgeHistory)
        .where(lt(fridgeHistory.id, oldestKept.id))
        .run();
    }
  }
}
