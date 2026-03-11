import type { RecipeContext } from "@/lib/types";
import { formatIngredient } from "@/lib/formatters";

interface RecipePanelProps {
  recipeState: RecipeContext | null;
  onStartCooking: () => void;
  onNextStep: () => void;
  onResetCooking: () => void;
  onToggleIngredient: (ingredientName: string) => void;
}

export function RecipePanel({
  recipeState,
  onStartCooking,
  onNextStep,
  onResetCooking,
  onToggleIngredient,
}: RecipePanelProps) {
  const recipe = recipeState?.recipe ?? null;

  if (!recipe) {
    return (
      <section className="rounded-[28px] border border-stone-300/70 bg-white/95 p-6 shadow-[0_12px_40px_rgba(28,25,23,0.08)]">
        <h2 className="text-lg font-semibold text-stone-900">Recipe</h2>
        <div className="mt-6 flex h-[420px] flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-gradient-to-br from-stone-50 to-orange-50 p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-900 text-2xl text-white shadow-sm">
            📖
          </div>
          <h3 className="mt-4 text-lg font-semibold text-stone-900">
            Your recipe will appear here
          </h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-stone-500">
            Upload a recipe document to see extracted servings, ingredients,
            timings, and cooking steps in a structured format.
          </p>
        </div>
      </section>
    );
  }

  const totalSteps = recipe.steps.length;
  const currentStepIndex = recipeState?.current_step ?? 0;
  const cookingStarted = recipeState?.cooking_started ?? false;
  const checkedIngredients = recipeState?.checked_ingredients ?? [];
  const scaledServings = recipeState?.scaled_servings ?? null;

  const safeCurrentStepIndex =
    totalSteps > 0
      ? Math.min(Math.max(currentStepIndex, 0), totalSteps - 1)
      : 0;

  const progressPercent =
    totalSteps > 0
      ? ((safeCurrentStepIndex + (cookingStarted ? 1 : 0)) / totalSteps) * 100
      : 0;

  const currentStep =
    totalSteps > 0 ? recipe.steps[safeCurrentStepIndex] : null;

  return (
    <section className="rounded-[28px] border border-stone-300/70 bg-white/95 p-6 shadow-[0_12px_40px_rgba(28,25,23,0.08)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Recipe</h2>
          <p className="mt-1 text-sm text-stone-500">
            Your live cooking plan updates here as you cook.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              cookingStarted
                ? "bg-emerald-100 text-emerald-800"
                : "bg-stone-100 text-stone-700"
            }`}
          >
            {cookingStarted ? "Cooking in progress" : "Ready to cook"}
          </span>

          {scaledServings !== null && (
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-800">
              Scaled to {scaledServings} servings
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-8">
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-stone-50 p-7 lg:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
              <div className="max-w-3xl">
                <p className="text-sm font-medium text-stone-600">
                  {cookingStarted ? "You’re cooking" : "Ready to cook"}
                </p>

                <h3 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900 lg:text-4xl">
                  {recipe.title}
                </h3>

                {recipe.description && (
                  <p className="mt-4 max-w-2xl text-base leading-8 text-stone-600">
                    {recipe.description}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-3 text-sm">
                  <span className="rounded-full bg-white px-4 py-2 text-stone-700 shadow-sm transition-all duration-300">
                    Serves {recipe.servings}
                  </span>

                  {recipe.original_servings &&
                    recipe.original_servings !== recipe.servings && (
                      <span className="rounded-full bg-white px-4 py-2 text-stone-700 shadow-sm transition-all duration-300">
                        Originally {recipe.original_servings}
                      </span>
                    )}

                  {recipe.prep_time_minutes !== null && (
                    <span className="rounded-full bg-white px-4 py-2 text-stone-700 shadow-sm transition-all duration-300">
                      Prep {recipe.prep_time_minutes} min
                    </span>
                  )}

                  {recipe.cook_time_minutes !== null && (
                    <span className="rounded-full bg-white px-4 py-2 text-stone-700 shadow-sm transition-all duration-300">
                      Cook {recipe.cook_time_minutes} min
                    </span>
                  )}

                  <span className="rounded-full bg-white px-4 py-2 capitalize text-stone-700 shadow-sm">
                    {recipe.difficulty}
                  </span>

                  {recipe.cuisine && (
                    <span className="rounded-full bg-white px-4 py-2 text-stone-700 shadow-sm transition-all duration-300">
                      {recipe.cuisine}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto">
                {!cookingStarted ? (
                  <button
                    type="button"
                    onClick={onStartCooking}
                    className="cursor-pointer min-w-[180px] rounded-2xl bg-stone-900 px-5 py-3 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-black"
                  >
                    Start cooking
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onNextStep}
                      className="cursor-pointer min-w-[180px] rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-700"
                    >
                      Next step
                    </button>

                    <button
                      type="button"
                      onClick={onResetCooking}
                      className="cursor-pointer min-w-[180px] rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-stone-100"
                    >
                      Reset
                    </button>
                  </>
                )}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between text-sm font-medium text-stone-600">
                <span>Cooking progress</span>
                <span>
                  Step {Math.min(safeCurrentStepIndex + 1, totalSteps)} of{" "}
                  {totalSteps}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-stone-900 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm transition-all duration-300">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-800">
                Current focus
              </p>

              <div className="mt-3 flex items-start gap-3">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-200 text-sm font-semibold text-amber-900">
                  {currentStep ? currentStep.step_number : "•"}
                </div>

                <div>
                  <p className="text-base font-semibold text-stone-900">
                    {currentStep
                      ? `Step ${currentStep.step_number}`
                      : "Not started"}
                  </p>
                  <p className="mt-2 text-base leading-8 text-stone-700">
                    {currentStep
                      ? currentStep.instruction
                      : "Start cooking to begin the guided flow."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-stone-500">
              Ingredients
            </h4>
            <span className="text-xs text-stone-500">
              {checkedIngredients.length} / {recipe.ingredients.length} ready
            </span>
          </div>

          <ul className="mt-4 space-y-4">
            {recipe.ingredients.map((ingredient, index) => {
              const isChecked = checkedIngredients.includes(ingredient.name);

              return (
                <li key={`${ingredient.name}-${index}`}>
                  <button
                    type="button"
                    onClick={() => onToggleIngredient(ingredient.name)}
                    className={`cursor-pointer w-full rounded-2xl border p-4 text-left transition-all duration-300 ${
                      isChecked
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-stone-200 bg-white hover:-translate-y-0.5 hover:border-stone-300 hover:bg-stone-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                          isChecked
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-stone-300 bg-white text-transparent"
                        }`}
                      >
                        ✓
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`font-medium ${
                            isChecked
                              ? "text-emerald-900 line-through"
                              : "text-stone-900"
                          }`}
                        >
                          {formatIngredient(ingredient)}
                        </p>

                        {ingredient.preparation && (
                          <p className="mt-1 text-sm text-stone-600">
                            {ingredient.preparation}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-stone-500">
            Steps
          </h4>

          <ol className="mt-4 space-y-4">
            {recipe.steps.map((step, index) => {
              const isActive = cookingStarted && index === safeCurrentStepIndex;
              const isCompleted =
                cookingStarted && index < safeCurrentStepIndex;

              return (
                <li
                  key={step.step_number}
                  className={`rounded-2xl border p-5 transition-all duration-300 ${
                    isActive
                      ? "border-orange-300 bg-orange-50 shadow-sm"
                      : isCompleted
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-stone-200 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            isActive
                              ? "text-orange-700"
                              : isCompleted
                                ? "text-emerald-700"
                                : "text-stone-700"
                          }`}
                        >
                          Step {step.step_number}
                        </p>

                        {isActive && (
                          <span className="rounded-full bg-orange-200 px-2.5 py-1 text-xs font-medium text-orange-800">
                            Current step
                          </span>
                        )}

                        {isCompleted && (
                          <span className="rounded-full bg-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800">
                            Done
                          </span>
                        )}
                      </div>

                      <p className="mt-2 leading-7 text-stone-800">
                        {step.instruction}
                      </p>
                    </div>
                  </div>

                  {(step.duration_minutes !== null ||
                    step.requires_attention) && (
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      {step.duration_minutes !== null && (
                        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-600">
                          {step.duration_minutes} min
                        </span>
                      )}
                      {step.requires_attention && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">
                          Needs attention
                        </span>
                      )}
                    </div>
                  )}

                  {step.tips.length > 0 && (
                    <div className="mt-3 rounded-xl bg-stone-50 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                        Tips
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-600">
                        {step.tips.map((tip, tipIndex) => (
                          <li key={`${step.step_number}-tip-${tipIndex}`}>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
