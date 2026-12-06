import Database from "better-sqlite3";
import {
  drizzle,
  type BetterSQLite3Database,
} from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { fileURLToPath } from "node:url";
import { FridgeItemSchema, type FridgeItem } from "../core/entities.js";
import { fridgeItems } from "./tables.js";

// file path for drizzle
const MIGRATIONS_FOLDER = fileURLToPath(
  new URL("../../drizzle", import.meta.url),
);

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

  // write entries
  save(items: FridgeItem[]): void {
    // check for invalid items
    const checked = items.map((item) => FridgeItemSchema.parse(item));
    // del rows, insert new list
    this.db.transaction((tx) => {
      tx.delete(fridgeItems).run();
      if (checked.length > 0) {
        tx.insert(fridgeItems).values(checked).run();
      }
    });
  }
}
