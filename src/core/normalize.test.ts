import { describe, it, expect } from "vitest";
import { normalizeName } from "./normalize.js";

// normalization testing
// lowercase, trim, singularize
describe("normalizeName", () => {
  it("trims spaces, lowercases and singularizes", () => {
    expect(normalizeName("  Eggs ")).toBe("egg");
  });
  //unchanged words list + squash whitespace
  it("leaves always plural listed foods alone", () => {
    expect(normalizeName("Collard    Greens")).toBe("collard greens");
  });
  //alter last word only
  it("singularizes only the last word", () => {
    expect(normalizeName("  Eggs Benedict ")).toBe("eggs benedict");
  });
  // empty string
  it("handles empty string", () => {
    expect(normalizeName("")).toBe("");
  });
  // whitespace string
  it("handles string with only spaces", () => {
    expect(normalizeName("   ")).toBe("");
  });
});
