"use client";

import { RecipeCompanionClient } from "@/components/recipe/RecipeCompanionClient";
import { CopilotProvider } from "@/components/providers/CopilotProvider";

export default function Home() {
  return (
    <CopilotProvider>
      <RecipeCompanionClient />
    </CopilotProvider>
  );
}
