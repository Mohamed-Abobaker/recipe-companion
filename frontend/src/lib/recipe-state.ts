import type { Ingredient, Recipe, RecipeContext } from "./types";

function scaleIngredient(
  ingredient: Ingredient,
  scaleFactor: number,
): Ingredient {
  return {
    ...ingredient,
    quantity:
      ingredient.quantity != null
        ? Math.round(ingredient.quantity * scaleFactor * 100) / 100
        : null,
  };
}

// Centralize recipe scaling logic so both the assistant and direct UI controls update servings and ingredient quantities the same way.
export function scaleRecipeContext(
  context: RecipeContext,
  targetServings: number,
): RecipeContext {
  if (!context.recipe || targetServings <= 0) {
    return context;
  }

  const recipe = context.recipe;
  const baseServings = recipe.servings || 1;
  const scaleFactor = targetServings / baseServings;
  const originalServings = recipe.original_servings ?? recipe.servings;

  const updatedRecipe: Recipe = {
    ...recipe,
    servings: targetServings,
    original_servings: originalServings,
    ingredients: recipe.ingredients.map((ingredient) =>
      scaleIngredient(ingredient, scaleFactor),
    ),
  };

  return {
    ...context,
    recipe: updatedRecipe,
    scaled_servings: targetServings,
  };
}

// Starting cooking always sets the flow to the first step so the UI has a clear initial state for progress and guidance.
export function startCookingContext(context: RecipeContext): RecipeContext {
  return {
    ...context,
    cooking_started: true,
    current_step: 0,
  };
}

// Step progression is clamped to the recipe length to prevent invalid step indexes when users or the assistant advance repeatedly.
export function goToNextStepContext(context: RecipeContext): RecipeContext {
  if (!context.recipe) {
    return context;
  }

  const maxIndex = Math.max(context.recipe.steps.length - 1, 0);

  return {
    ...context,
    cooking_started: true,
    current_step: Math.min(context.current_step + 1, maxIndex),
  };
}

export function goToStepContext(
  context: RecipeContext,
  stepNumber: number,
): RecipeContext {
  if (!context.recipe) {
    return context;
  }

  const stepIndex = Math.max(
    0,
    Math.min(stepNumber - 1, context.recipe.steps.length - 1),
  );

  return {
    ...context,
    cooking_started: true,
    current_step: stepIndex,
  };
}

export function toggleIngredientReadyContext(
  context: RecipeContext,
  ingredientName: string,
): RecipeContext {
  const exists = context.checked_ingredients.includes(ingredientName);

  return {
    ...context,
    checked_ingredients: exists
      ? context.checked_ingredients.filter((name) => name !== ingredientName)
      : [...context.checked_ingredients, ingredientName],
  };
}

// Substitutions update both the ingredient list and matching step text so the recipe remains readable and consistent after changes.
export function substituteIngredientContext(
  context: RecipeContext,
  originalIngredient: string,
  substituteIngredient: string,
): RecipeContext {
  if (!context.recipe) {
    return context;
  }

  const normalizedOriginal = originalIngredient.trim().toLowerCase();
  const normalizedSubstitute = substituteIngredient.trim().toLowerCase();

  const ingredients = [...context.recipe.ingredients];

  const originalIndex = ingredients.findIndex((ingredient) => {
    const ingredientName = ingredient.name.trim().toLowerCase();
    return (
      ingredientName === normalizedOriginal ||
      ingredientName.includes(normalizedOriginal) ||
      normalizedOriginal.includes(ingredientName)
    );
  });

  if (originalIndex === -1) {
    return context;
  }

  const substituteIndex = ingredients.findIndex((ingredient, index) => {
    if (index === originalIndex) return false;

    const ingredientName = ingredient.name.trim().toLowerCase();
    return (
      ingredientName === normalizedSubstitute ||
      ingredientName.includes(normalizedSubstitute) ||
      normalizedSubstitute.includes(ingredientName)
    );
  });

  const originalItem = ingredients[originalIndex];

  if (substituteIndex !== -1) {
    const substituteItem = ingredients[substituteIndex];

    ingredients[substituteIndex] = {
      ...substituteItem,
      quantity:
        (substituteItem.quantity ?? 0) + (originalItem.quantity ?? 0) || null,
    };

    ingredients.splice(originalIndex, 1);
  } else {
    ingredients[originalIndex] = {
      ...originalItem,
      name: substituteIngredient.trim(),
      substitutes: [],
    };
  }

  const originalRegex = new RegExp(originalIngredient, "gi");

  const updatedSteps = context.recipe.steps.map((step) => ({
    ...step,
    instruction: step.instruction.replace(
      originalRegex,
      substituteIngredient.trim(),
    ),
  }));

  return {
    ...context,
    recipe: {
      ...context.recipe,
      ingredients,
      steps: updatedSteps,
    },
  };
}

// Additions merge with existing ingredients when possible to avoid duplicate entries that would make the recipe harder to follow.
export function addIngredientContext(
  context: RecipeContext,
  ingredient: {
    name: string;
    quantity?: number | null;
    unit?: string | null;
    preparation?: string | null;
    category?: "produce" | "protein" | "dairy" | "pantry" | "spice" | "other";
  },
): RecipeContext {
  if (!context.recipe) {
    return context;
  }

  const normalizedName = ingredient.name.trim().toLowerCase();

  const existingIndex = context.recipe.ingredients.findIndex((item) => {
    const itemName = item.name.trim().toLowerCase();
    return itemName === normalizedName;
  });

  const nextIngredients = [...context.recipe.ingredients];

  if (existingIndex !== -1) {
    const existing = nextIngredients[existingIndex];

    nextIngredients[existingIndex] = {
      ...existing,
      quantity:
        existing.quantity != null || ingredient.quantity != null
          ? (existing.quantity ?? 0) + (ingredient.quantity ?? 0)
          : null,
      unit: existing.unit ?? ingredient.unit ?? null,
      preparation: existing.preparation ?? ingredient.preparation ?? null,
      category: existing.category ?? ingredient.category ?? "other",
    };
  } else {
    nextIngredients.push({
      name: ingredient.name.trim(),
      quantity: ingredient.quantity ?? null,
      unit: ingredient.unit ?? null,
      preparation: ingredient.preparation ?? null,
      category: ingredient.category ?? "other",
      substitutes: [],
    });
  }

  return {
    ...context,
    recipe: {
      ...context.recipe,
      ingredients: nextIngredients,
    },
  };
}

// Removing an ingredient also updates step text references to reduce visible inconsistencies in the recipe instructions.
export function removeIngredientContext(
  context: RecipeContext,
  ingredientName: string,
): RecipeContext {
  if (!context.recipe) {
    return context;
  }

  const normalizedTarget = ingredientName.trim().toLowerCase();

  const nextIngredients = context.recipe.ingredients.filter((ingredient) => {
    const currentName = ingredient.name.trim().toLowerCase();

    const isMatch =
      currentName === normalizedTarget ||
      currentName.includes(normalizedTarget) ||
      normalizedTarget.includes(currentName);

    return !isMatch;
  });

  const ingredientRegex = new RegExp(ingredientName, "gi");

  const nextSteps = context.recipe.steps.map((step) => ({
    ...step,
    instruction: step.instruction.replace(ingredientRegex, "that ingredient"),
  }));

  return {
    ...context,
    recipe: {
      ...context.recipe,
      ingredients: nextIngredients,
      steps: nextSteps,
    },
  };
}
