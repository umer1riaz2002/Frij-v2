import { describe, it, expect } from "vitest";
import { convert } from "./convert.js";

//conversion tests
// success cases
// g to kg
describe("convert", () => {
  it("converts grams to kilograms", () => {
    expect(convert(500, "g", "kg")).toBe(0.5);
  });
  // cup to ml
  it("converts cups to ml", () => {
    expect(convert(2, "cup", "ml")).toBe(480);
  });
  //tbsp to cup
  it("converts tablespoons to cups", () => {
    expect(convert(4, "tbsp", "cup")).toBe(0.25);
  });
  // lb to oz
  it("converts pounds to ounces", () => {
    expect(convert(1, "lb", "oz")).toBe(16);
  });
  // g to g
  it("converts grams to grams", () => {
    expect(convert(77, "g", "g")).toBe(77);
  });
  //  (alias) to (alias)
  it("converts grams (alias) to kilograms (alias)", () => {
    expect(convert(12000, "grams", "kilograms")).toBe(12);
  });

  // failure cases
  // weight to volume
  it("refuses to convert g to ml", () => {
    expect(() => convert(100, "g", "ml")).toThrow(
      `Can't convert weight to volume`,
    );
  });
  // from unknown unit
  it("refuses to convert unknown unit to g", () => {
    expect(() => convert(100, "banana", "g")).toThrow("Unknown unit: banana");
  });
  // to unknown unit
  it("refuses to convert ml to unknown unit", () => {
    expect(() => convert(50, "ml", "banana")).toThrow("Unknown unit: banana");
  });
});
