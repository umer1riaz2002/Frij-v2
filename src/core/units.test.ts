import { describe, expect, it } from "vitest";
import { findUnit, UNITS } from "./units";

// run tests for findUnit function
describe("findUnit", () => {
  it("should find a unit by name", () => {
    const unit = findUnit("kg");
    expect(unit?.kind).toBe("weight");
    expect(unit?.baseAmount).toBe(1000);
  });
  it("should find a unit by alias", () => {
    expect(findUnit("kilogram")?.name).toBe("kg");
  });
  it("should be case insensitive", () => {
    expect(findUnit("     KILOGRAM  ")?.name).toBe("kg");
  });
  it("should return undefined for unknown unit", () => {
    expect(findUnit("banana")).toBeUndefined();
  });
  it("should return one for the baseAmounts g,ml, and piece", () => {
    expect(findUnit("g")?.baseAmount).toBe(1);
    expect(findUnit("ml")?.baseAmount).toBe(1);
    expect(findUnit("piece")?.baseAmount).toBe(1);
  });
  it("should return undefined for empty string", () => {
    expect(findUnit("")).toBeUndefined();
  });
  it("oz should be weight strictly, fl oz should be volume", () => {
    expect(findUnit("oz")?.kind).toBe("weight");
    expect(findUnit("fl oz")?.kind).toBe("volume");
  });
});

// run tests for UNITS list
describe("UNITS list", () => {
  it("every unit is non-zero baseAmount", () => {
    for (const unit of UNITS) {
      expect(unit.baseAmount).toBeGreaterThan(0);
    }
  });
  it("every unit has at least one alias", () => {
    for (const unit of UNITS) {
      expect(unit.aliases.length).toBeGreaterThan(0);
    }
  });
});
