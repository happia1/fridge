"use client";

import { useCallback, useEffect, useState } from "react";
import { IconHeart, IconHeartFilled, IconPlus, IconToolsKitchen2 } from "@tabler/icons-react";
import { getSavedRecipes, setSavedRecipeFavorite } from "@/app/(main)/food/actions";
import { useToast } from "@/components/ui/Toast";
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
  const { showToast } = useToast();
  const [recipes, setRecipes] = useState<Awaited<ReturnType<typeof getSavedRecipes>> | null>(null);
  const [pendingFavorite, setPendingFavorite] = useState<string | null>(null);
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

  const changeFavorite = async (recipe: Awaited<ReturnType<typeof getSavedRecipes>>[number]) => {
    if (pendingFavorite !== null) return;
    const source = recipe.korean ? "korean" : "notion";
    setPendingFavorite(`${source}:${recipe.id}`);
    try {
      const isFavorite = await setSavedRecipeFavorite(source, recipe.id, !recipe.isFavorite);
      setRecipes((current) => current?.map((item) =>
        item.id === recipe.id && Boolean(item.korean) === Boolean(recipe.korean)
          ? { ...item, isFavorite }
          : item
      ) ?? null);
    } catch {
      showToast("즐겨찾기를 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setPendingFavorite(null);
    }
  };

  const term = query.trim().toLowerCase();
  const results = recipes?.filter((recipe) =>
    filters.every(({ key, values: options }) => !values[key] || options(recipe).includes(values[key]!)) &&
    [recipe.name, ...recipe.ingredients, ...(recipe.notion?.linkedIngredients ?? []),
      ...searchableFilters.flatMap(({ values: options }) => options(recipe))]
      .some((value) => value.toLowerCase().includes(term))
  ).sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));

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
              const style = recipe.korean
                ? ["한식", ...recipe.korean.tags.slice(1, 2)].join(" · ")
                : recipe.notion?.cuisines?.join(" · ") || recipe.notion?.courses?.[0] || "스타일 미등록";
              const minutes = recipe.notion?.totalMinutes;
              const Heart = recipe.isFavorite ? IconHeartFilled : IconHeart;
              return (
                <li key={`${recipe.korean ? "korean" : "notion"}:${recipe.id}`} className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-light bg-surface focus-within:border-honey">
                  <button type="button" onClick={() => setSelected(recipe)} className="flex w-full flex-1 flex-col text-left text-ink focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-honey">
                    <span className="pointer-events-none absolute left-2 right-14 top-2 z-10 w-fit max-w-[calc(100%-4rem)] truncate rounded-md bg-cream px-2 py-1 text-xs font-medium text-ink">
                      {style}
                    </span>
                    <span className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-cream text-stone">
                      {recipe.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={recipe.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : <IconToolsKitchen2 size={24} aria-hidden />}
                    </span>
                    <span className="line-clamp-2 break-keep px-3 py-2 text-sm font-semibold [overflow-wrap:anywhere]">{recipe.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void changeFavorite(recipe)}
                    aria-label={`${recipe.name} 즐겨찾기`}
                    aria-pressed={recipe.isFavorite}
                    aria-disabled={pendingFavorite !== null}
                    className={`absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey ${recipe.isFavorite ? "text-honey" : "text-ink"}`}
                  >
                    <Heart size={18} aria-hidden />
                  </button>
                  <div className="flex items-center justify-between gap-1 border-t border-border-light px-3">
                    <span className="text-xs tabular-nums text-stone">
                      {minutes != null ? `${minutes}분` : "시간 미등록"}
                    </span>
                    <button
                      type="button"
                      onClick={() => onFillFromRecipe(recipe)}
                      aria-label={`${recipe.name}, 끼니 추가`}
                      className="flex min-h-11 shrink-0 items-center gap-1 text-xs font-medium text-honey focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey"
                    >
                      <IconPlus size={14} aria-hidden />
                      끼니 추가
                    </button>
                  </div>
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
