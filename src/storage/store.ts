import Database from "better-sqlite3";
import {
  drizzle,
  type BetterSQLite3Database,
} from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { desc, eq, lt } from "drizzle-orm";
import { fileURLToPath } from "node:url";
import * as z from "zod";
import { FridgeItemSchema, type FridgeItem } from "../core/entities.js";
import { fridgeHistory, fridgeItems } from "./tables.js";

// file path for drizzle
const MIGRATIONS_FOLDER = fileURLToPath(
  new URL("../../drizzle", import.meta.url),
);

// how many snapshots to keep for undo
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

  // write entries, after taking a snapshot of the current fridge for undo
  save(items: FridgeItem[]): void {
    // check for invalid items
    const checked = items.map((item) => FridgeItemSchema.parse(item));
    // snapshot, replace and trim history together: all or nothing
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

  // put the fridge back to how it was before the last save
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
    // turn the saved text back into checked fridge items
    const items = z.array(FridgeItemSchema).parse(JSON.parse(latest.items));
    // restore the snapshot and remove it from the history together
    this.db.transaction(() => {
      this.replaceItems(items);
      this.db
        .delete(fridgeHistory)
        .where(eq(fridgeHistory.id, latest.id))
        .run();
    });
    return true;
  }

  // del rows, insert new list (no snapshot, so undo can use it too)
  private replaceItems(items: FridgeItem[]): void {
    this.db.delete(fridgeItems).run();
    if (items.length > 0) {
      this.db.insert(fridgeItems).values(items).run();
    }
  }

  // keep only the newest HISTORY_LIMIT snapshots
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
