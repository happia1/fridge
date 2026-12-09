"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconHeart, IconHeartFilled, IconPlus, IconToolsKitchen2, IconX } from "@tabler/icons-react";
import { getSavedRecipes, setSavedRecipeFavorite } from "@/app/(main)/food/actions";
import { useToast } from "@/components/ui/Toast";
import CollapsingCards from "@/components/ui/cue-collapsing-cards-accordion";
import { RecipeDetailSheet } from "@/components/food/RecipeDetailSheet";
import type { NormalizedRecipe } from "@/lib/foodSafetyRecipe";

const PREVIEW_COUNT = 6;
const PAGE_SIZE = 12;

const styleAliases: Record<string, string> = {
  Korean: "한식", Chinese: "중식", Japanese: "일식", Vietnamese: "베트남 요리",
  Turkish: "터키 요리", Mexican: "멕시코 요리", Asian: "아시아 요리",
  Italian: "양식", "North American": "양식", Southern: "양식", "Middle-Eastern": "중동 요리",
};

function recipeStyle(recipe: NormalizedRecipe) {
  if (recipe.korean) return "한식";
  const style = recipe.notion?.cuisines?.find((value) => value && !["Vegan", "Vegetarian"].includes(value));
  return style ? styleAliases[style] ?? style : "기타 요리";
}

const styleOrder = ["한식", "중식", "일식", "양식", "베트남 요리", "터키 요리"];

const searchableFilters = [
  { key: "course", label: "코스", values: (r: NormalizedRecipe) => r.notion?.courses ?? [] },
  { key: "tag", label: "태그", values: (r: NormalizedRecipe) => r.korean?.tags ?? r.notion?.tags ?? [] },
  { key: "cuisine", label: "요리 스타일", values: (r: NormalizedRecipe) => [recipeStyle(r), ...(r.notion?.cuisines ?? [])] },
  { key: "credit", label: "크레딧", values: (r: NormalizedRecipe) => r.korean ? ["식품안전나라"] : r.notion?.credit ? [r.notion.credit] : [] },
  { key: "prep", label: "준비 시간", values: (r: NormalizedRecipe) => r.notion?.prepMinutes != null ? [String(r.notion.prepMinutes)] : [], time: true },
  { key: "total", label: "총 소요시간", values: (r: NormalizedRecipe) => r.notion?.totalMinutes != null ? [String(r.notion.totalMinutes)] : [], time: true },
  { key: "favorite", label: "즐겨찾기", values: (r: NormalizedRecipe) => r.notion?.favorite ? ["즐겨찾기"] : [] },
] as const;

const hiddenFilters = ["credit", "course", "favorite", "prep"];
const filters = searchableFilters.filter(({ key }) => key !== "cuisine" && !hiddenFilters.includes(key));

export function SavedRecipePicker({ onFillFromRecipe }: { onFillFromRecipe: (recipe: NormalizedRecipe) => void }) {
  const { showToast } = useToast();
  const [recipes, setRecipes] = useState<Awaited<ReturnType<typeof getSavedRecipes>> | null>(null);
  const [pendingFavorite, setPendingFavorite] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<Partial<Record<(typeof filters)[number]["key"], string>>>({});
  const [style, setStyle] = useState("");
  const [page, setPage] = useState(1);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pageScrollRef = useRef<HTMLDivElement>(null);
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

  const styleCounts = new Map<string, number>();
  for (const recipe of recipes ?? []) {
    const title = recipeStyle(recipe);
    styleCounts.set(title, (styleCounts.get(title) ?? 0) + 1);
  }
  const catalogStyle = (recipe: NormalizedRecipe) => {
    const title = recipeStyle(recipe);
    return (styleCounts.get(title) ?? 0) < 3 ? "기타 스타일" : title;
  };
  const styles = Array.from(new Set(recipes?.map(catalogStyle))).sort((a, b) =>
    Number(a === "기타 스타일") - Number(b === "기타 스타일") ||
    (styleOrder.includes(a) ? styleOrder.indexOf(a) : styleOrder.length) -
    (styleOrder.includes(b) ? styleOrder.indexOf(b) : styleOrder.length) || a.localeCompare(b, "ko")
  );
  const styleCards = styles.map((title) => ({
    title,
    image: recipes?.find((recipe) => recipe.image && catalogStyle(recipe) === title)?.image,
  }));

  const term = query.trim().toLowerCase();
  const results = recipes?.filter((recipe) =>
    (!style || catalogStyle(recipe) === style) &&
    filters.every(({ key, values: options }) => !values[key] || options(recipe).includes(values[key]!)) &&
    [recipe.name, ...recipe.ingredients, ...(recipe.notion?.linkedIngredients ?? []),
      ...searchableFilters.flatMap(({ values: options }) => options(recipe))]
      .some((value) => value.toLowerCase().includes(term))
  ).sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));

  const pageCount = Math.max(1, Math.ceil((results?.length ?? 0) / PAGE_SIZE));

  function changePage(next: number) {
    setPage(next);
    pageScrollRef.current?.scrollTo({ top: 0 });
  }

  const renderCards = (items: NonNullable<typeof results>) => (
    <ul aria-label="레시피 카드 목록" className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-[repeat(auto-fill,minmax(158px,1fr))]">
      {items.map((recipe) => {
        const style = recipeStyle(recipe);
        const minutes = recipe.notion?.totalMinutes;
        const Heart = recipe.isFavorite ? IconHeartFilled : IconHeart;
        return (
          <li key={`${recipe.korean ? "korean" : "notion"}:${recipe.id}`} className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-light bg-surface focus-within:border-honey">
            <button type="button" onClick={() => setSelected(recipe)} className="flex w-full flex-1 flex-col text-left text-ink focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-honey">
              <span className="pointer-events-none absolute left-1.5 right-12 top-1.5 z-10 w-fit max-w-[calc(100%-3.5rem)] truncate rounded-md bg-cream px-2 py-1 text-xs font-medium text-ink">
                {style}
              </span>
              <span className="flex aspect-[5/3] w-full items-center justify-center overflow-hidden bg-cream text-stone">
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
              className={`absolute right-1 top-1 z-10 grid size-11 place-items-center rounded-full bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey ${recipe.isFavorite ? "text-honey" : "text-ink"}`}
            >
              <Heart size={18} aria-hidden />
            </button>
            <div className="flex items-center justify-between gap-1 border-t border-border-light px-2">
              <span className="text-xs tabular-nums text-stone">
                {minutes != null ? `${minutes}분` : "시간 미등록"}
              </span>
              <button
                type="button"
                onClick={() => { dialogRef.current?.close(); onFillFromRecipe(recipe); }}
                aria-label={`${recipe.name}, 끼니 추가`}
                className="flex min-h-11 shrink-0 items-center gap-0.5 text-xs font-medium text-honey focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey"
              >
                <IconPlus size={14} aria-hidden />
                끼니 추가
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );

  const detail = (
    <RecipeDetailSheet
      recipe={selected}
      open={!!selected}
      onClose={() => setSelected(null)}
      onFillFromRecipe={(recipe) => {
        setSelected(null);
        dialogRef.current?.close();
        onFillFromRecipe(recipe);
      }}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {styleCards.length > 0 && (
        <>
          <CollapsingCards items={styleCards} selected={style} onSelect={(value) => setStyle(style === value ? "" : value)} />
          {style && <button type="button" onClick={() => setStyle("")} className="min-h-11 self-start text-sm text-stone">모든 스타일 보기</button>}
        </>
      )}
      <input
        type="search"
        aria-label="레시피 카탈로그 검색"
        placeholder="메뉴·재료·태그 검색"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="min-h-11 w-full rounded-xl border border-border-light bg-cream px-3 text-base text-ink"
      />
      {recipes && recipes.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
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
                  onChange={(event) => setValues({ ...values, [filter.key]: event.target.value })}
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
        <>
          {renderCards(results.slice(0, PREVIEW_COUNT))}
          {results.length > PREVIEW_COUNT && (
            <button
              type="button"
              onClick={() => {
                changePage(1);
                setCatalogOpen(true);
                dialogRef.current?.showModal();
              }}
              className="min-h-11 w-full rounded-xl border border-border-light text-sm font-medium text-ink"
            >
              더 보기 ({results.length}개)
            </button>
          )}
        </>
      )}
      <dialog
        ref={dialogRef}
        aria-labelledby="recipe-pages-heading"
        onClose={() => { setCatalogOpen(false); setSelected(null); }}
        onCancel={(event) => {
          if (selected) {
            event.preventDefault();
            setSelected(null);
          }
        }}
        className="fixed inset-0 m-auto max-h-none w-[calc(100%-1.5rem)] max-w-3xl overflow-visible rounded-2xl bg-surface text-ink backdrop:bg-black/60"
      >
        {catalogOpen && (
          <>
            <div className="flex max-h-[85dvh] min-h-0 flex-col overflow-hidden rounded-2xl">
              <header className="flex items-center justify-between gap-3 border-b border-border-light px-4 py-2">
                <h3 id="recipe-pages-heading" className="text-base font-semibold">{style || "전체 레시피"} · {results?.length ?? 0}개</h3>
                <button type="button" onClick={() => dialogRef.current?.close()} aria-label="레시피 목록 닫기" className="grid size-11 place-items-center">
                  <IconX size={20} aria-hidden />
                </button>
              </header>
              <div ref={pageScrollRef} className="min-h-0 overflow-y-auto p-3">
                {renderCards(results?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? [])}
              </div>
              <nav aria-label="레시피 페이지" className="flex items-center justify-between border-t border-border-light px-4 py-1 text-sm">
                <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)} className="min-h-11 px-2 disabled:opacity-40">이전</button>
                <span aria-live="polite" className="tabular-nums text-stone">{page} / {pageCount}</span>
                <button type="button" disabled={page >= pageCount} onClick={() => changePage(page + 1)} className="min-h-11 px-2 disabled:opacity-40">다음</button>
              </nav>
            </div>
            {detail}
          </>
        )}
      </dialog>
      {!catalogOpen && detail}
    </div>
  );
}
