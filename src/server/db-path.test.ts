import { describe, it, expect } from "vitest";
import { getDbPath } from "./db-path";

describe("getDbPath", () => {
  it("locates a file called frij.db", () => {
    expect(getDbPath().endsWith("frij.db")).toBe(true);
  });
});
