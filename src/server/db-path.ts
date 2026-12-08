import envPaths from "env-paths";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

// Frij local database destination
export function getDbPath(): string {
  const folder = envPaths("frij", { suffix: "" }).data;
  mkdirSync(folder, { recursive: true });
  return join(folder, "frij.db");
}
