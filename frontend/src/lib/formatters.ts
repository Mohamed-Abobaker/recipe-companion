import type { Ingredient } from "./types";

export function formatIngredient(ingredient: Ingredient): string {
  const parts = [
    ingredient.quantity != null ? String(ingredient.quantity) : null,
    ingredient.unit,
    ingredient.name,
  ].filter(Boolean);

  return parts.join(" ");
}
