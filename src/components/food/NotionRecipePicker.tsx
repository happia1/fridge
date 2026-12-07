"use client";

import { useState } from "react";
import { IconBook2, IconChevronRight } from "@tabler/icons-react";
import { getNotionRecipes } from "@/app/(main)/food/actions";
import { RecipeDetailSheet } from "@/components/food/RecipeDetailSheet";
import { BottomSheet } from "@/components/ui/BottomSheet";
import type { NormalizedRecipe } from "@/lib/foodSafetyRecipe";

export function NotionRecipePicker({ selectedDate }: { selectedDate: string }) {
  const [open, setOpen] = useState(false);
  const [recipes, setRecipes] = useState<NormalizedRecipe[] | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<NormalizedRecipe | null>(null);

  const openRecipes = async () => {
    setOpen(true);
    setError(false);
    try {
      setRecipes(await getNotionRecipes());
    } catch {
      setError(true);
    }
  };

  const term = query.trim().toLowerCase();
  const results = recipes?.filter((recipe) =>
    [recipe.name, ...recipe.ingredients, ...(recipe.notion?.tags ?? [])]
      .some((value) => value.toLowerCase().includes(term))
  );

  return (
    <>
      <button type="button" onClick={openRecipes} className="flex min-h-10 items-center gap-1.5 text-sm font-medium text-stone">
        <IconBook2 size={16} aria-hidden />
        내 레시피
        <IconChevronRight size={14} aria-hidden />
      </button>
      <BottomSheet open={open && !selected} onClose={() => setOpen(false)} fixedHeight>
        <h2 className="mb-3 text-lg font-semibold text-ink">내 레시피</h2>
        <input
          type="search"
          aria-label="내 레시피 검색"
          placeholder="메뉴·재료·태그 검색"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="mb-3 min-h-11 rounded-xl border border-border-light bg-cream px-3 text-base text-ink"
        />
        {error ? (
          <button type="button" onClick={openRecipes} className="min-h-11 text-sm text-stone">
            불러오지 못했어요. 다시 시도
          </button>
        ) : !results ? (
          <p role="status" className="py-4 text-sm text-stone">불러오는 중…</p>
        ) : results.length === 0 ? (
          <p role="status" className="py-4 text-sm text-stone">
            {recipes?.length ? "검색에 맞는 레시피가 없어요." : "가져온 레시피가 없어요."}
          </p>
        ) : (
          <ul className="min-h-0 flex-1 divide-y divide-border-light overflow-y-auto">
            {results.map((recipe) => (
              <li key={recipe.id}>
                <button
                  type="button"
                  onClick={() => setSelected(recipe)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-left text-ink"
                >
                  {recipe.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={recipe.image} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{recipe.name}</span>
                    {recipe.notion?.tags.length ? (
                      <span className="block text-sm text-stone">{recipe.notion.tags.join(" · ")}</span>
                    ) : null}
                  </span>
                  <IconChevronRight className="shrink-0" size={16} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </BottomSheet>
      <RecipeDetailSheet
        recipe={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        selectedDate={selectedDate}
      />
    </>
  );
}
