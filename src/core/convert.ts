import { findUnit } from "./units.js";
// conversion function
export function convert(amount: number, from: string, to: string): number {
  const fromUnit = findUnit(from);
  const toUnit = findUnit(to);
  //check valid units
  if (!fromUnit) {
    throw new Error(`Unknown unit: ${from}`);
  }
  if (!toUnit) {
    throw new Error(`Unknown unit: ${to}`);
  }
  // check units same kind
  // throw message
  if (fromUnit.kind !== toUnit.kind) {
    throw new Error(`Can't convert ${fromUnit.kind} to ${toUnit.kind}`);
  }

  const result = (amount * fromUnit.baseAmount) / toUnit.baseAmount;
  return Math.round(result * 100) / 100;
}
