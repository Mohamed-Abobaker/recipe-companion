"use client";

import { useEffect, useRef, useState } from "react";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";
import type { RecipeContext } from "@/lib/types";
import {
  RECIPE_SESSION_INDEX_KEY,
  getRecipeSessionKey,
  PersistedRecipeSession,
} from "@/lib/session-storage";
import { UploadPanel } from "@/components/upload/UploadPanel";
import { RecipePanel } from "@/components/recipe/RecipePanel";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { uploadRecipe } from "@/lib/api";
import {
  addIngredientContext,
  goToNextStepContext,
  goToStepContext,
  removeIngredientContext,
  scaleRecipeContext,
  startCookingContext,
  substituteIngredientContext,
  toggleIngredientReadyContext,
} from "@/lib/recipe-state";

const EMPTY_RECIPE_CONTEXT: RecipeContext = {
  document_text: null,
  recipe: null,
  current_step: 0,
  scaled_servings: null,
  checked_ingredients: [],
  cooking_started: false,
};

export function RecipeCompanionClient() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadThreadId, setUploadThreadId] = useState<string | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recipeState, setRecipeState] =
    useState<RecipeContext>(EMPTY_RECIPE_CONTEXT);
  const [fileMeta, setFileMeta] = useState<{
    name: string;
    size: number;
    type: string;
  } | null>(null);

  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const hasRecipe = Boolean(recipeState.recipe);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const lastThreadId = window.localStorage.getItem(
        RECIPE_SESSION_INDEX_KEY,
      );
      if (!lastThreadId) return;

      const raw = window.localStorage.getItem(
        getRecipeSessionKey(lastThreadId),
      );
      if (!raw) return;

      const persisted: PersistedRecipeSession = JSON.parse(raw);

      setUploadThreadId(persisted.threadId);
      setRunId(persisted.runId);
      setRecipeState(persisted.state);
      setFileMeta(persisted.fileMeta ?? null);
    } catch (error) {
      console.error("Failed to restore persisted recipe session", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!uploadThreadId) return;
    if (!recipeState.recipe) return;

    try {
      const payload: PersistedRecipeSession = {
        threadId: uploadThreadId,
        runId,
        state: recipeState,
        fileMeta,
      };

      window.localStorage.setItem(RECIPE_SESSION_INDEX_KEY, uploadThreadId);

      window.localStorage.setItem(
        getRecipeSessionKey(uploadThreadId),
        JSON.stringify(payload),
      );
    } catch (error) {
      console.error("Failed to persist recipe session", error);
    }
  }, [uploadThreadId, runId, recipeState, fileMeta]);

  // Expose the current recipe state to Copilot so the assistant can answer questions using the uploaded recipe rather than inventing generic steps.
  useCopilotReadable({
    description:
      "The currently uploaded recipe and cooking session state. Use this as the source of truth. Never invent ingredients or steps that are not present here.",
    value: recipeState,
  });

  // Provide a lightweight summary as additional context to help the assistant quickly reason about ingredients, steps, and cooking progress.
  useCopilotReadable({
    description:
      "A quick summary of the recipe for the cooking assistant to reference.",
    value: recipeState.recipe
      ? {
          title: recipeState.recipe.title,
          servings: recipeState.recipe.servings,
          current_step: recipeState.current_step,
          cooking_started: recipeState.cooking_started,
          ingredients: recipeState.recipe.ingredients.map(
            (ingredient) => ingredient.name,
          ),
          steps: recipeState.recipe.steps.map((step) => ({
            step_number: step.step_number,
            instruction: step.instruction,
          })),
        }
      : null,
  });

  // Keep recipe mutations inside explicit frontend actions so UI updates stay predictable and we avoid invalid direct state patching from the model.
  useCopilotAction({
    name: "scale_recipe",
    description:
      "Scale the current recipe to a target number of servings and update the app UI.",
    parameters: [
      {
        name: "target_servings",
        type: "number",
        description: "The desired number of servings.",
        required: true,
      },
    ],
    handler: async ({ target_servings }) => {
      const nextState = scaleRecipeContext(
        recipeState,
        Number(target_servings),
      );
      setRecipeState(nextState);
      return `Scaled the recipe to ${target_servings} servings.`;
    },
  });

  useCopilotAction({
    name: "start_cooking",
    description:
      "Mark cooking as started and set the current step to the first step.",
    parameters: [],
    handler: async () => {
      const nextState = startCookingContext(recipeState);
      setRecipeState(nextState);
      return "Cooking started. The recipe is now on step 1.";
    },
  });

  useCopilotAction({
    name: "go_to_next_step",
    description:
      "Advance the recipe to the next cooking step and update the UI.",
    parameters: [],
    handler: async () => {
      const nextState = goToNextStepContext(recipeState);
      setRecipeState(nextState);

      const currentStep = nextState.recipe?.steps[nextState.current_step];
      return currentStep
        ? `Moved to step ${currentStep.step_number}: ${currentStep.instruction}`
        : "Moved to the next step.";
    },
  });

  useCopilotAction({
    name: "go_to_step",
    description: "Jump to a specific recipe step number and update the UI.",
    parameters: [
      {
        name: "step_number",
        type: "number",
        description: "The human-readable recipe step number, starting at 1.",
        required: true,
      },
    ],
    handler: async ({ step_number }) => {
      const nextState = goToStepContext(recipeState, Number(step_number));
      setRecipeState(nextState);

      const currentStep = nextState.recipe?.steps[nextState.current_step];
      return currentStep
        ? `Moved to step ${currentStep.step_number}: ${currentStep.instruction}`
        : `Moved to step ${step_number}.`;
    },
  });

  useCopilotAction({
    name: "toggle_ingredient_ready",
    description: "Mark an ingredient as ready or not ready in the UI.",
    parameters: [
      {
        name: "ingredient_name",
        type: "string",
        description: "The ingredient name to mark ready or unready.",
        required: true,
      },
    ],
    handler: async ({ ingredient_name }) => {
      const nextState = toggleIngredientReadyContext(
        recipeState,
        String(ingredient_name),
      );
      setRecipeState(nextState);
      return `Updated readiness for ${ingredient_name}.`;
    },
  });

  // Ingredient substitution is handled client-side so the visible recipe always stays in sync, even when substitutions also affect step instructions.
  useCopilotAction({
    name: "substitute_ingredient",
    description:
      "Replace, swap, or substitute one ingredient in the current recipe with another. If the substitute already exists in the recipe, merge the quantities and remove the original ingredient.",
    parameters: [
      {
        name: "original_ingredient",
        type: "string",
        description: "The ingredient currently in the recipe to replace.",
        required: true,
      },
      {
        name: "substitute_ingredient",
        type: "string",
        description: "The ingredient that should replace it.",
        required: true,
      },
    ],
    handler: async ({ original_ingredient, substitute_ingredient }) => {
      const nextState = substituteIngredientContext(
        recipeState,
        String(original_ingredient),
        String(substitute_ingredient),
      );

      setRecipeState(nextState);

      return `Updated the recipe by replacing ${original_ingredient} with ${substitute_ingredient}. If the substitute was already present, the ingredients were merged.`;
    },
  });

  // Adding ingredients through a controlled action lets us merge duplicates safely instead of relying on fragile raw patch operations.
  useCopilotAction({
    name: "add_ingredient",
    description:
      "Add a new ingredient to the current recipe. If the ingredient already exists, merge the quantity into the existing ingredient instead of duplicating it.",
    parameters: [
      {
        name: "name",
        type: "string",
        description: "The ingredient name.",
        required: true,
      },
      {
        name: "quantity",
        type: "number",
        description: "The ingredient quantity, if known.",
        required: false,
      },
      {
        name: "unit",
        type: "string",
        description: "The ingredient unit, if known.",
        required: false,
      },
      {
        name: "preparation",
        type: "string",
        description: "Preparation notes like diced or minced.",
        required: false,
      },
      {
        name: "category",
        type: "string",
        description:
          "Ingredient category: produce, protein, dairy, pantry, spice, or other.",
        required: false,
      },
    ],
    handler: async ({ name, quantity, unit, preparation, category }) => {
      const nextState = addIngredientContext(recipeState, {
        name: String(name),
        quantity:
          typeof quantity === "number"
            ? quantity
            : quantity
              ? Number(quantity)
              : null,
        unit: unit ? String(unit) : null,
        preparation: preparation ? String(preparation) : null,
        category:
          category &&
          ["produce", "protein", "dairy", "pantry", "spice", "other"].includes(
            String(category),
          )
            ? (String(category) as
                | "produce"
                | "protein"
                | "dairy"
                | "pantry"
                | "spice"
                | "other")
            : "other",
      });

      setRecipeState(nextState);

      return `Added ${name} to the recipe.`;
    },
  });

  // Removing ingredients is handled in the frontend to keep the recipe state consistent and to update any visible step text references at the same time.
  useCopilotAction({
    name: "remove_ingredient",
    description:
      "Remove an ingredient from the current recipe. Also update any step text that references it.",
    parameters: [
      {
        name: "ingredient_name",
        type: "string",
        description: "The ingredient to remove from the recipe.",
        required: true,
      },
    ],
    handler: async ({ ingredient_name }) => {
      const nextState = removeIngredientContext(
        recipeState,
        String(ingredient_name),
      );

      setRecipeState(nextState);

      return `Removed ${ingredient_name} from the recipe.`;
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setError(null);
  };

  // Uploading is the single entry point into the cooking flow: once parsing succeeds, we immediately render the recipe and move the user into the workspace.
  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please choose a recipe PDF or text file first.");
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      const result = await uploadRecipe(selectedFile);

      setUploadThreadId(result.threadId);
      setRunId(result.runId);
      setRecipeState(result.state);

      const newFileMeta = selectedFile
        ? {
            name: selectedFile.name,
            size: selectedFile.size,
            type: selectedFile.type,
          }
        : null;

      setFileMeta(newFileMeta);

      // After a successful upload, move the user directly into the recipe/chat workspace so the next interaction feels immediate and guided.
      requestAnimationFrame(() => {
        workspaceRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while uploading the recipe.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartCooking = () => {
    setRecipeState((current) => startCookingContext(current));
  };

  const handleNextStep = () => {
    setRecipeState((current) => goToNextStepContext(current));
  };

  const handleResetCooking = () => {
    setRecipeState((current) => ({
      ...current,
      current_step: 0,
      cooking_started: false,
      checked_ingredients: [],
    }));
  };

  const handleToggleIngredient = (ingredientName: string) => {
    setRecipeState((current) =>
      toggleIngredientReadyContext(current, ingredientName),
    );
  };

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f7f3ee_0%,#f5f5f4_35%,#f8fafc_100%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1580px] flex-col px-4 py-6 sm:px-6 lg:px-12 lg:py-10">
        <header className="mb-10">
          <div className="inline-flex items-center rounded-full border border-orange-200 bg-white/90 px-3 py-1 text-sm font-medium text-orange-700 shadow-sm backdrop-blur">
            🍳 Recipe Companion
          </div>

          <div className="mt-5 grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-start">
            <div>
              <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
                Turn any recipe document into a guided cooking experience.
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
                Upload a recipe, review the extracted structure, and cook step
                by step with an AI assistant that can help you scale servings,
                update ingredients, and guide progress.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Upload
                  </p>
                  <p className="mt-2 text-sm text-stone-700">
                    Parse recipe PDFs and text files into structured data.
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Cook
                  </p>
                  <p className="mt-2 text-sm text-stone-700">
                    Track ingredients, steps, and recipe progress visually.
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Assist
                  </p>
                  <p className="mt-2 text-sm text-stone-700">
                    Ask for scaling, substitutions, and next-step guidance.
                  </p>
                </div>
              </div>
            </div>

            <UploadPanel
              selectedFile={selectedFile}
              threadId={uploadThreadId}
              runId={runId}
              isUploading={isUploading}
              error={error}
              onFileChange={handleFileChange}
              onUpload={handleUpload}
              fileMeta={fileMeta}
            />
          </div>
        </header>

        <div
          ref={workspaceRef}
          className="grid items-start gap-6 lg:gap-8 xl:grid-cols-[1.15fr_0.95fr]"
        >
          <RecipePanel
            recipeState={recipeState}
            onStartCooking={handleStartCooking}
            onNextStep={handleNextStep}
            onResetCooking={handleResetCooking}
            onToggleIngredient={handleToggleIngredient}
          />

          <ChatPanel hasRecipe={hasRecipe} />
        </div>
      </div>
    </main>
  );
}
