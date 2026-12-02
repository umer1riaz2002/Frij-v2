import { FridgeItemSchema, RecipeIngredientSchema } from './entities';
import { describe, it, expect } from 'vitest';

// test data for fridge item shchema
const validItem = [
  {
    id: 1,
    name: 'Onion',
    quantity: 5,
    unit: 'kg',
    category: 'Vegetable',
    addedAt: '2024-06-01',
    size: 'medium',
  },
]; 

//test data for recipe ingredient schema
const validIngredient = [{
    name: 'eggs',
    quantity: '6',
    unit: 'pieces',
    size: 'medium',
}]

// run tests for fridge items
describe('FridgeItemSchema', () => {
  it('accepts a valid fridge item', () => {
    const result = FridgeItemSchema.safeParse(validItem);
    expect(result.success).toBe(true);
  });

  it('rejects an invalid item', () => {
    const result = FridgeItemSchema.safeParse({ ...validItem, quantity: -2 });
    expect(result.success).toBe(false);
  });
});

// run tests for recipe ingredients
describe('RecipeIngredientSchema', () => {
    it('accepts a valid recipe ingredient', () => {
        const result = RecipeIngredientSchema.safeParse(validIngredient)
        expect(result.success).toBe(true);
    });
    it('rejects an invalid ingredient', () => {
        const result = RecipeIngredientSchema.safeParse({ 
            ...validIngredient, size: 'Tiny'});
        expect(result.success).toBe(false);
    });
});