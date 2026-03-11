import { describe, expect, it } from "vitest";
import type { RecipeContext } from "./types";
import {
  addIngredientContext,
  removeIngredientContext,
  scaleRecipeContext,
  substituteIngredientContext,
} from "./recipe-state";

const baseContext: RecipeContext = {
  document_text: "Test recipe",
  current_step: 0,
  scaled_servings: null,
  checked_ingredients: [],
  cooking_started: false,
  recipe: {
    title: "Simple Pasta",
    description: "A simple pasta recipe",
    servings: 2,
    original_servings: null,
    prep_time_minutes: 10,
    cook_time_minutes: 15,
    difficulty: "easy",
    cuisine: "Italian",
    dietary_tags: [],
    source_text: "Test recipe",
    ingredients: [
      {
        name: "garlic",
        quantity: 2,
        unit: "cloves",
        preparation: "minced",
        category: "produce",
        substitutes: [],
      },
      {
        name: "basil",
        quantity: 3,
        unit: "tbsp",
        preparation: "chopped",
        category: "produce",
        substitutes: [],
      },
    ],
    steps: [
      {
        step_number: 1,
        instruction: "Cook the garlic in olive oil.",
        duration_minutes: 3,
        timer_label: null,
        requires_attention: false,
        tips: [],
      },
      {
        step_number: 2,
        instruction: "Add basil and stir well.",
        duration_minutes: 2,
        timer_label: null,
        requires_attention: false,
        tips: [],
      },
    ],
  },
};

describe("recipe-state helpers", () => {
  it("scales recipe servings and ingredient quantities", () => {
    const result = scaleRecipeContext(baseContext, 4);

    expect(result.recipe?.servings).toBe(4);
    expect(result.recipe?.original_servings).toBe(2);
    expect(result.recipe?.ingredients[0].quantity).toBe(4);
    expect(result.recipe?.ingredients[1].quantity).toBe(6);
  });

  it("substitutes an ingredient and updates step text", () => {
    const result = substituteIngredientContext(
      baseContext,
      "garlic",
      "shallots",
    );

    expect(result.recipe?.ingredients[0].name).toBe("shallots");
    expect(result.recipe?.steps[0].instruction).toContain("shallots");
  });

  it("adds a new ingredient", () => {
    const result = addIngredientContext(baseContext, {
      name: "onions",
      quantity: 2,
      unit: "count",
      category: "produce",
    });

    expect(result.recipe?.ingredients).toHaveLength(3);
    expect(result.recipe?.ingredients[2].name).toBe("onions");
  });

  it("removes an ingredient and updates step text", () => {
    const result = removeIngredientContext(baseContext, "basil");

    expect(result.recipe?.ingredients).toHaveLength(1);
    expect(result.recipe?.ingredients[0].name).toBe("garlic");
    expect(result.recipe?.steps[1].instruction).toContain("that ingredient");
  });
});
