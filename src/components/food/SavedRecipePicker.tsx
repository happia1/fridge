"use client";

import { useCallback, useEffect, useState } from "react";
import { IconPlus, IconToolsKitchen2 } from "@tabler/icons-react";
import { getSavedRecipes } from "@/app/(main)/food/actions";
import CarouselCards from "@/components/ui/carousel-cards";
import { RecipeDetailSheet } from "@/components/food/RecipeDetailSheet";
import type { NormalizedRecipe } from "@/lib/foodSafetyRecipe";

const PAGE_SIZE = 6;

const searchableFilters = [
  { key: "course", label: "코스", values: (r: NormalizedRecipe) => r.notion?.courses ?? [] },
  { key: "tag", label: "태그", values: (r: NormalizedRecipe) => r.korean?.tags ?? r.notion?.tags ?? [] },
  { key: "cuisine", label: "요리 스타일", values: (r: NormalizedRecipe) => r.korean ? ["한식"] : r.notion?.cuisines ?? [] },
  { key: "credit", label: "크레딧", values: (r: NormalizedRecipe) => r.korean ? ["식품안전나라"] : r.notion?.credit ? [r.notion.credit] : [] },
  { key: "prep", label: "준비 시간", values: (r: NormalizedRecipe) => r.notion?.prepMinutes != null ? [String(r.notion.prepMinutes)] : [], time: true },
  { key: "total", label: "총 소요시간", values: (r: NormalizedRecipe) => r.notion?.totalMinutes != null ? [String(r.notion.totalMinutes)] : [], time: true },
  { key: "favorite", label: "즐겨찾기", values: (r: NormalizedRecipe) => r.notion?.favorite ? ["즐겨찾기"] : [] },
] as const;

const hiddenFilters = ["credit", "course", "favorite", "prep"];
const filters = searchableFilters.filter(({ key }) => !hiddenFilters.includes(key));

export function SavedRecipePicker({ onFillFromRecipe }: { onFillFromRecipe: (recipe: NormalizedRecipe) => void }) {
  const [recipes, setRecipes] = useState<NormalizedRecipe[] | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<Partial<Record<(typeof filters)[number]["key"], string>>>({});
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<NormalizedRecipe | null>(null);

  const loadRecipes = useCallback(async () => {
    setError(false);
    try {
      setRecipes(await getSavedRecipes());
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void loadRecipes();
  }, [loadRecipes]);

  const term = query.trim().toLowerCase();
  const results = recipes?.filter((recipe) =>
    filters.every(({ key, values: options }) => !values[key] || options(recipe).includes(values[key]!)) &&
    [recipe.name, ...recipe.ingredients, ...(recipe.notion?.linkedIngredients ?? []),
      ...searchableFilters.flatMap(({ values: options }) => options(recipe))]
      .some((value) => value.toLowerCase().includes(term))
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <input
        type="search"
        aria-label="레시피 카탈로그 검색"
        placeholder="메뉴·재료·태그 검색"
        value={query}
        onChange={(event) => { setQuery(event.target.value); setLimit(PAGE_SIZE); }}
        className="min-h-11 w-full rounded-xl border border-border-light bg-cream px-3 text-base text-ink"
      />
      {recipes && recipes.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {filters.map((filter) => {
            const time = "time" in filter;
            const options = Array.from(new Set(recipes.flatMap(filter.values)))
              .sort((a, b) => time ? Number(a) - Number(b) : a.localeCompare(b, "ko"));
            if (!options.length) return null;
            return (
              <label key={filter.key} className="flex min-w-0 flex-col gap-1 text-xs font-medium text-stone">
                {filter.label}
                <select
                  value={values[filter.key] ?? ""}
                  onChange={(event) => {
                    setValues({ ...values, [filter.key]: event.target.value });
                    setLimit(PAGE_SIZE);
                  }}
                  className="min-h-10 w-full min-w-0 rounded-lg border border-border-light bg-surface px-2 text-sm text-ink"
                >
                  <option value="">전체</option>
                  {options.map((option) => <option key={option} value={option}>{time ? `${option}분` : option}</option>)}
                </select>
              </label>
            );
          })}
        </div>
      )}
      {error ? (
        <button type="button" onClick={loadRecipes} className="min-h-11 text-sm text-stone">
          불러오지 못했어요. 다시 시도
        </button>
      ) : !results ? (
        <p role="status" className="py-4 text-sm text-stone">불러오는 중…</p>
      ) : results.length === 0 ? (
        <p role="status" className="py-4 text-sm text-stone">
          {recipes?.length ? "검색과 필터에 맞는 레시피가 없어요." : "가져온 레시피가 없어요."}
        </p>
      ) : (
        <div>
          <CarouselCards key={JSON.stringify([term, values])} count={Math.min(results.length, limit)}>
            {results.slice(0, limit).map((recipe) => {
              const summary = [
                ...(recipe.notion?.courses ?? recipe.korean?.tags.slice(1, 2) ?? []),
                ...(recipe.notion?.totalMinutes != null ? [`${recipe.notion.totalMinutes}분`] : []),
                ...(recipe.korean ? [`${recipe.korean.kcal} kcal`] : []),
              ].join(" · ");
              return (
                <li key={`${recipe.korean ? "korean" : "notion"}:${recipe.id}`} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-light bg-surface focus-within:border-honey hover:border-stone">
                  <button type="button" onClick={() => setSelected(recipe)} className="flex flex-1 flex-col text-left text-ink focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-honey">
                    <span className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-cream text-stone">
                      {recipe.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={recipe.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : <IconToolsKitchen2 size={24} aria-hidden />}
                    </span>
                    <span className="flex flex-col gap-1 px-3 py-2">
                      <span className="line-clamp-2 break-keep [overflow-wrap:anywhere] text-sm font-semibold">{recipe.name}</span>
                      {summary && <span className="line-clamp-2 text-xs tabular-nums text-stone">{summary}</span>}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onFillFromRecipe(recipe)}
                    aria-label={`${recipe.name}, 이 끼니에 넣기`}
                    className="flex min-h-11 items-center gap-1 border-t border-border-light px-3 text-xs font-medium text-ink hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-honey"
                  >
                    <IconPlus size={14} aria-hidden />
                    끼니에 넣기
                  </button>
                </li>
              );
            })}
          </CarouselCards>
          {results.length > limit && (
            <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)}
              className="mt-3 min-h-11 w-full rounded-xl border border-border-light text-sm font-medium text-ink">
              더 보기 ({results.length - limit})
            </button>
          )}
        </div>
      )}
      <RecipeDetailSheet
        recipe={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        onFillFromRecipe={(recipe) => {
          setSelected(null);
          onFillFromRecipe(recipe);
        }}
      />
    </div>
  );
}
