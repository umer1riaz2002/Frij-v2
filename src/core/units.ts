export type UnitKind = "weight" | "volume" | "count";

// Unit type defined with name, kind, baseAmount, and aliases
export type Unit = {
  name: string;
  kind: UnitKind;
  baseAmount: number;
  aliases: string[];
};

// list of units with their base amounts and aliases
export const UNITS: Unit[] = [
  {
    name: "g",
    kind: "weight",
    baseAmount: 1,
    aliases: ["gram", "grams", "gr", "gms"],
  },
  {
    name: "kg",
    kind: "weight",
    baseAmount: 1000,
    aliases: ["kilogram", "kilograms", "kilo", "kilos", "kgs", "kgms"],
  },
  {
    name: "lb",
    kind: "weight",
    baseAmount: 453.59,
    aliases: ["lbs", "pound", "pounds"],
  },
  {
    name: "oz",
    kind: "weight",
    baseAmount: 28.35,
    aliases: ["ounce", "ounces", "ozs"],
  },
  {
    name: "ml",
    kind: "volume",
    baseAmount: 1,
    aliases: ["millilitre", "millilitres", "milliliter", "milliliters", "mls"],
  },
  {
    name: "l",
    kind: "volume",
    baseAmount: 1000,
    aliases: ["litre", "litres", "liter", "liters", "ls"],
  },
  {
    name: "tsp",
    kind: "volume",
    baseAmount: 5,
    aliases: ["teaspoon", "teaspoons", "tsps"],
  },
  {
    name: "tbsp",
    kind: "volume",
    baseAmount: 15,
    aliases: ["tablespoon", "tablespoons", "tbsps", "tblsp", "tblsps", "tbs"],
  },
  { name: "cup", kind: "volume", baseAmount: 240, aliases: ["cups"] },
  {
    name: "fl oz",
    kind: "volume",
    baseAmount: 29.57,
    aliases: ["floz", "fl ozs", "fluid ounce", "fluid ounces"],
  },
  {
    name: "piece",
    kind: "count",
    baseAmount: 1,
    aliases: ["pieces", "pc", "whole", "whole pieces", "pcs"],
  },
];

// find unit by name or alias
export function findUnit(input: string): Unit | undefined {
  const clean = input.trim().toLowerCase();
  return UNITS.find(
    (unit) => unit.name === clean || unit.aliases.includes(clean),
  );
}
