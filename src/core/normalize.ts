import pluralize from "pluralize";

//list of unchanged words
const UNCHANGED_WORDS = ["molasses", "grits", "greens", "fries", "oats"];
for (const word of UNCHANGED_WORDS) {
  pluralize.addUncountableRule(word);
}

// normalize function (trim, lowercase, singularize)
export function normalizeName(name: string): string {
  const words = name
    .trim()
    .toLowerCase()
    .split(" ")
    .filter((word) => word !== "");

  const lastWord = words.pop();
  if (lastWord === undefined) {
    return "";
  }
  //singularizing last word only
  words.push(pluralize.singular(lastWord));
  return words.join(" ");
}
