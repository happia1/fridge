"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { IconBook2, IconChevronRight, IconPlus, IconToolsKitchen2 } from "@tabler/icons-react";
import { getSavedRecipes } from "@/app/(main)/food/actions";
import { RecipeDetailSheet } from "@/components/food/RecipeDetailSheet";
import { BottomSheet } from "@/components/ui/BottomSheet";
import type { NormalizedRecipe } from "@/lib/foodSafetyRecipe";

const PAGE_SIZE = 6;
const INLINE_PREVIEW_COUNT = 3;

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

export function SavedRecipePicker({ selectedDate, inline = false }: { selectedDate: string; inline?: boolean }) {
  const previewCount = inline ? INLINE_PREVIEW_COUNT : PAGE_SIZE;
  const [open, setOpen] = useState(false);
  const [recipes, setRecipes] = useState<NormalizedRecipe[] | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<Partial<Record<(typeof filters)[number]["key"], string>>>({});
  const [limit, setLimit] = useState(previewCount);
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
    if (inline) void loadRecipes();
  }, [inline, loadRecipes]);

  const term = query.trim().toLowerCase();
  const results = recipes?.filter((recipe) =>
    filters.every(({ key, values: options }) => !values[key] || options(recipe).includes(values[key]!)) &&
    [recipe.name, ...recipe.ingredients, ...(recipe.notion?.linkedIngredients ?? []),
      ...searchableFilters.flatMap(({ values: options }) => options(recipe))]
      .some((value) => value.toLowerCase().includes(term))
  );

  const library = (
    <>
      <input
        type="search"
        aria-label="내 레시피 검색"
        placeholder="메뉴·재료·태그 검색"
        value={query}
        onChange={(event) => { setQuery(event.target.value); setLimit(previewCount); }}
        className="min-h-11 w-full rounded-xl border border-border-light bg-cream px-3 text-base text-ink"
      />
      {recipes && recipes.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                    setLimit(previewCount);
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
        <div className={inline ? "" : "min-h-0 flex-1 overflow-y-auto"}>
          <ul className={inline ? "divide-y divide-border-light" : "divide-y divide-border-light"}>
            {results.slice(0, limit).map((recipe) => {
              const summary = [
                ...(recipe.notion?.courses ?? recipe.korean?.tags.slice(1, 2) ?? []),
                ...(recipe.notion?.totalMinutes != null ? [`${recipe.notion.totalMinutes}분`] : []),
                ...(recipe.korean ? [`${recipe.korean.kcal} kcal`] : []),
              ].join(" · ");
              return (
                <li key={recipe.id} className={inline ? "flex min-w-0 items-center gap-2 py-2" : ""}>
                  <button type="button" onClick={() => setSelected(recipe)}
                    className={inline ? "flex min-w-0 flex-1 items-center gap-2 text-left text-ink" : "flex min-h-12 w-full items-center gap-3 py-2 text-left text-ink"}>
                    <span className={inline ? "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cream" : "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cream"}>
                      {recipe.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={recipe.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : <IconToolsKitchen2 size={20} aria-hidden />}
                    </span>
                    <span className={inline ? "flex min-w-0 flex-1 flex-col gap-0.5" : "min-w-0 flex-1"}>
                      <span className="line-clamp-2 break-words text-sm font-semibold">{recipe.name}</span>
                      {summary && <span className="text-xs text-stone">{summary}</span>}
                    </span>
                    {!inline && <IconChevronRight className="shrink-0" size={16} aria-hidden />}
                  </button>
                  {inline && (
                    <Link
                      prefetch={false}
                      href={`/food/add?${new URLSearchParams({ date: selectedDate, [recipe.korean ? "koreanRecipe" : "notionRecipe"]: recipe.id })}`}
                      aria-label={`${recipe.name}, 오늘 식단에 추가`}
                      className="flex min-h-11 shrink-0 items-center gap-1 px-1 text-xs font-medium text-ink"
                    >
                      <IconPlus size={14} aria-hidden />
                      추가
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          {results.length > limit && (
            <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)}
              className="mt-3 min-h-11 w-full rounded-xl border border-border-light text-sm font-medium text-ink">
              더 보기 ({results.length - limit})
            </button>
          )}
        </div>
      )}
    </>
  );

  return (
    <>
      {inline ? (
        <div className="flex min-w-0 flex-col gap-3">{library}</div>
      ) : (
        <>
          <button type="button" onClick={() => { setOpen(true); void loadRecipes(); }} className="flex min-h-10 items-center gap-1.5 text-sm font-medium text-stone">
            <IconBook2 size={16} aria-hidden />
            내 레시피
            <IconChevronRight size={14} aria-hidden />
          </button>
          <BottomSheet open={open && !selected} onClose={() => setOpen(false)} fixedHeight>
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <h2 className="text-lg font-semibold text-ink">내 레시피</h2>
              {library}
            </div>
          </BottomSheet>
        </>
      )}
      <RecipeDetailSheet
        recipe={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        selectedDate={selectedDate}
      />
    </>
  );
}
