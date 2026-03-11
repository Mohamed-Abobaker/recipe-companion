"use client";

import { useEffect, useRef } from "react";
import { CopilotChat } from "@copilotkit/react-ui";

interface ChatPanelProps {
  hasRecipe: boolean;
}

export function ChatPanel({ hasRecipe }: ChatPanelProps) {
  const chatShellRef = useRef<HTMLDivElement | null>(null);

  // The prebuilt Copilot chat does not reliably auto-scroll in this setup, so we observe message changes and keep the conversation pinned to the latest reply.
  useEffect(() => {
    const shell = chatShellRef.current;
    if (!shell) return;

    const messagesEl = shell.querySelector(
      ".copilotKitMessages",
    ) as HTMLDivElement | null;
    if (!messagesEl) return;

    const scrollToBottom = () => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    scrollToBottom();

    const observer = new MutationObserver(() => {
      scrollToBottom();
    });

    observer.observe(messagesEl, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, [hasRecipe]);

  return (
    <section className="flex h-[700px] sm:h-[760px] xl:h-[820px] flex-col rounded-[28px] border border-stone-300/70 bg-white/95 p-7 shadow-[0_12px_40px_rgba(28,25,23,0.08)]">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-stone-900 text-xl text-white shadow-sm">
          💬
        </div>

        <div>
          <h2 className="text-lg font-semibold text-stone-900">
            Cooking Assistant
          </h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            Ask about substitutions, scaling, timings, or what to do next.
          </p>
        </div>
      </div>

      {!hasRecipe ? (
        <div className="mt-6 flex h-[700px] flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-stone-500">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-900 text-2xl text-white shadow-sm">
            🍲
          </div>
          <p className="mt-4 text-base font-medium text-stone-800">
            Upload a recipe first to unlock the cooking assistant.
          </p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-stone-500">
            Once a recipe is loaded, you can ask about steps, scaling,
            substitutions, and cooking progress.
          </p>
        </div>
      ) : (
        <div
          ref={chatShellRef}
          className="mt-6 h-[590px] sm:h-[640px] xl:h-[700px] overflow-hidden rounded-[24px] border border-stone-300/70 bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
        >
          <CopilotChat
            // These instructions strongly bias the assistant toward calling frontend actions for recipe changes instead of attempting direct state patches.
            instructions={`
You are a helpful cooking assistant for the currently uploaded recipe.

Rules:
- The uploaded recipe and current cooking state are available in the app context.
- Never invent ingredients, steps, temperatures, or timings that are not in the uploaded recipe unless clearly labeled as a suggestion.
- Never directly patch or modify state yourself.
- For any recipe change, you MUST call one of the available frontend actions.
- If the user asks what the first step is, answer using the uploaded recipe steps.
- If the user asks to double, halve, or scale the recipe, call the "scale_recipe" action.
- If the user says "start cooking", call the "start_cooking" action.
- If the user asks "what's next?" or says they are ready for the next step, call the "go_to_next_step" action.
- If the user asks to go to a specific step, call the "go_to_step" action.
- If the user mentions an ingredient is ready, call the "toggle_ingredient_ready" action.
- If the user asks to replace, swap, or substitute one ingredient for another, call the "substitute_ingredient" action.
- If the user asks to add an ingredient, call the "add_ingredient" action.
- If the user asks to remove, delete, or take out an ingredient, call the "remove_ingredient" action.
- Do not attempt to apply state patches directly.
- Be concise, practical, and encouraging.
`}
            labels={{
              title: "Recipe Assistant",
              initial: "Ask a cooking question to get started.",
            }}
            className="h-full"
          />
        </div>
      )}
    </section>
  );
}
