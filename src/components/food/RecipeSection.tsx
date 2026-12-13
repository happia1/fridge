"use client";

import { useState } from "react";
import { IconToolsKitchen2 } from "@tabler/icons-react";
import { mirror } from "@/lib/homeTheme";
import { SavedRecipePicker } from "@/components/food/SavedRecipePicker";
import { RecipeDetailSheet } from "@/components/food/RecipeDetailSheet";
import { RecipeNoteSheet } from "@/components/food/RecipeNoteSheet";
import type { NormalizedRecipe } from "@/lib/foodSafetyRecipe";

export function RecipeSection({
  workspaceId,
  recommendedRecipe,
  recipeNotesCount,
  onFillFromRecipe,
}: {
  workspaceId: string;
  recommendedRecipe: NormalizedRecipe | null;
  recipeNotesCount: number;
  onFillFromRecipe: (recipe: NormalizedRecipe) => void;
}) {
  const [recipeOpen, setRecipeOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  return (
    <section aria-labelledby="recipe-catalog-heading" className="flex min-w-0 flex-col gap-3 border-t border-border-light pt-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 id="recipe-catalog-heading" className="scroll-mt-16 text-base font-semibold text-ink">레시피북</h2>
        <button type="button" onClick={() => setNotesOpen(true)} className="min-h-11 text-xs font-medium text-stone">
          레시피 노트 {recipeNotesCount}
        </button>
      </div>
      {recommendedRecipe && (
        <button
          type="button"
          onClick={() => setRecipeOpen(true)}
          className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl border border-border-light bg-surface px-3 text-left text-sm text-ink"
        >
          <IconToolsKitchen2 size={16} className="shrink-0 text-honey" aria-hidden />
          <span className={`shrink-0 text-xs ${mirror.secondary}`}>오늘의 추천</span>
          <span className="truncate">{recommendedRecipe.name}</span>
        </button>
      )}
      <SavedRecipePicker onFillFromRecipe={onFillFromRecipe} />

      <RecipeDetailSheet
        recipe={recommendedRecipe}
        open={recipeOpen}
        onClose={() => setRecipeOpen(false)}
        onFillFromRecipe={(recipe) => {
          setRecipeOpen(false);
          onFillFromRecipe(recipe);
        }}
      />

      <RecipeNoteSheet
        open={notesOpen}
        onClose={() => setNotesOpen(false)}
        workspaceId={workspaceId}
        onFillFromRecipe={(recipe) => {
          setNotesOpen(false);
          onFillFromRecipe(recipe);
        }}
      />

    </section>
  );
}
