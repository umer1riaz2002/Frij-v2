import * as z from "zod";

// spoonacular result
const AnswerSchema = z.object({ targetAmount: z.number() });

// spoonacular request
export async function convertAmount(
  ingredientName: string,
  sourceAmount: number,
  sourceUnit: string,
  targetUnit: string,
  apiKey: string,
): Promise<number> {
  const params = new URLSearchParams({
    apiKey,
    ingredientName,
    sourceAmount: String(sourceAmount),
    sourceUnit,
    targetUnit,
  });
  const response = await fetch(
    `https://api.spoonacular.com/recipes/convert?${params.toString()}`,
    { signal: AbortSignal.timeout(5000) },
  );
  if (!response.ok) {
    throw new Error(`Spoonacular answered ${response.status}`);
  }
  return AnswerSchema.parse(await response.json()).targetAmount;
}
