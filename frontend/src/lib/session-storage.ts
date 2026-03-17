import type { RecipeContext } from "@/lib/types";

export const RECIPE_SESSION_INDEX_KEY = "recipe-companion:last-thread-id";

export interface PersistedRecipeSession {
  threadId: string;
  runId: string | null;
  state: RecipeContext;
  fileMeta?: {
    name: string;
    size: number;
    type: string;
  } | null;
}

export function getRecipeSessionKey(threadId: string) {
  return `recipe-companion:session:${threadId}`;
}
