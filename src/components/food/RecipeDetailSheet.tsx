"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconLoader2 } from "@tabler/icons-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { useToast } from "@/components/ui/Toast";
import { copyRecipeImageToStorage } from "@/app/(main)/food/actions";
import { recipeTime, type NormalizedRecipe } from "@/lib/foodSafetyRecipe";

const MEMO_STEP_COUNT = 3;

/** 식탁 탭 "추천 레시피" 배너 및 끼니 등록 "레시피 찾아보기"(검색 결과/즐겨찾기/최근 본)
 * 양쪽이 공유하는 상세 팝업 — 완성 사진, 재료, 조리 단계, 출처(식품안전나라 공공데이터) 표기.
 * 두 호출부의 "채우기" 동선이 서로 달라 하단 버튼 동작을 분기한다:
 * - onFillFromRecipe가 있으면(끼니 등록 화면 "안"에서 열린 경우) 그 콜백만 호출하고 끝 —
 *   이미 등록 화면 위에 떠 있으므로 페이지 이동 없이 그 자리에서 폼을 채운다.
 * - 없으면(식탁 탭 배너에서 열린 경우, selectedDate 필요) 완성 사진을 우리 Storage로
 *   복사한 뒤 끼니 등록 화면으로 이동해 메뉴명/이미지/재료/조리 요약을 프리필한다. */
export function RecipeDetailSheet({
  recipe,
  open,
  onClose,
  selectedDate,
  onFillFromRecipe,
}: {
  recipe: NormalizedRecipe | null;
  open: boolean;
  onClose: () => void;
  /** food 탭 배너에서 열렸을 때만 필요("오늘 메뉴로 추가하기"의 이동 대상 날짜) */
  selectedDate?: string;
  /** 끼니 등록 화면 안에서 열렸을 때만 전달 — 있으면 페이지 이동 대신 이 콜백으로 그 자리에서 채운다. */
  onFillFromRecipe?: (recipe: NormalizedRecipe) => void;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToToday = async () => {
    if (!recipe) return;

    if (onFillFromRecipe) {
      onFillFromRecipe(recipe);
      return;
    }

    if (recipe.notion || recipe.korean) {
      const params = new URLSearchParams({
        date: selectedDate ?? "",
        [recipe.korean ? "koreanRecipe" : "notionRecipe"]: recipe.id,
      });
      router.push(`/food/add?${params.toString()}`);
      return;
    }

    setIsAdding(true);

    let imageUrl = "";
    if (recipe.image) {
      const result = await copyRecipeImageToStorage(recipe.image);
      if (result.ok) {
        imageUrl = result.url;
      } else {
        showToast("레시피 사진은 가져오지 못했지만 나머지 내용은 채워드릴게요.");
      }
    }

    const memoSummary = recipe.steps
      .slice(0, MEMO_STEP_COUNT)
      .map((s) => s.text)
      .join("\n");

    const params = new URLSearchParams({ date: selectedDate ?? "", menu: recipe.name });
    if (imageUrl) params.set("recipeImage", imageUrl);
    if (recipe.ingredients.length) params.set("recipeIngredients", recipe.ingredients.join(","));
    if (memoSummary) params.set("recipeMemo", memoSummary);

    setIsAdding(false);
    router.push(`/food/add?${params.toString()}`);
  };

  return (
    <BottomSheet open={open && !!recipe} onClose={onClose} tall>
      {recipe && (
        <div className="flex flex-col gap-4">
          {recipe.image && (
            <a href={recipe.image} target="_blank" rel="noreferrer" aria-label={`${recipe.name} 대표 사진 크게 보기`}
              className="flex h-60 w-full items-center justify-center overflow-hidden rounded-xl bg-cream sm:h-80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={recipe.image} alt={recipe.name} className="h-full w-full object-contain" />
            </a>
          )}

          <div className="flex flex-col gap-1">
            <span className="text-[19px] font-medium text-ink">{recipe.name}</span>
            {recipe.notion ? (
              <div className="flex flex-wrap gap-3 text-[14px] text-stone">
                <a href={recipe.notion.pageUrl} target="_blank" rel="noreferrer" className="underline">
                  Notion에서 보기
                </a>
                {recipe.notion.reference && recipe.notion.reference !== recipe.notion.sourceUrl && (
                  <a href={recipe.notion.reference} target="_blank" rel="noreferrer" className="underline">
                    참고 조리법
                  </a>
                )}
                {recipe.notion.photoSource && recipe.notion.photoSource !== recipe.notion.reference && recipe.notion.photoSource !== recipe.notion.sourceUrl && (
                  <a href={recipe.notion.photoSource} target="_blank" rel="noreferrer" className="underline">
                    사진 출처
                  </a>
                )}
                {recipe.notion.sourceUrl && (
                  <a href={recipe.notion.sourceUrl} target="_blank" rel="noreferrer" className="underline">
                    원문 레시피
                  </a>
                )}
              </div>
            ) : recipe.korean ? (
              <a href={recipe.korean.sourceUrl} target="_blank" rel="noreferrer" className="text-sm text-stone underline">
                출처 · 식품안전나라
              </a>
            ) : (
              <span className="text-[13px] text-[var(--text-muted)]">출처 · 식품안전나라</span>
            )}
          </div>

          {recipe.notion && (
            <dl className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-stone">
              {([
                ["코스", recipe.notion.courses?.join(" · ")],
                ["요리 스타일", recipe.notion.cuisines?.join(" · ")],
                ["크레딧", recipe.notion.credit],
                ["준비 시간", recipe.notion.prepMinutes != null ? `${recipe.notion.prepMinutes}분` : null],
                ["총 소요시간", recipeTime(recipe).minutes != null ? recipeTime(recipe).label : null],
                ["태그", recipe.notion.tags.join(" · ")],
              ] as const).filter(([, value]) => value).map(([label, value]) => (
                <div key={label} className="flex gap-1.5"><dt>{label}</dt><dd className="font-medium text-ink">{value}</dd></div>
              ))}
            </dl>
          )}

          {recipe.korean && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-cream p-3 text-sm text-ink">
              <div>
                <dt>요리 스타일</dt><dd className="font-semibold">한식</dd>
              </div>
              <div><dt>총 소요시간</dt><dd className="font-semibold">{recipeTime(recipe).label}</dd></div>
              <div>
                <dt>열량</dt>
                <dd className="font-semibold">{recipe.korean.kcal} kcal</dd>
              </div>
              <div>
                <dt>표시 기준</dt>
                <dd>{recipe.korean.servingGrams === null ? "원자료 중량 미표기" : `1인분 ${recipe.korean.servingGrams} g`}</dd>
              </div>
              {([
                ["탄수화물", recipe.korean.carbGrams, "g"],
                ["단백질", recipe.korean.proteinGrams, "g"],
                ["지방", recipe.korean.fatGrams, "g"],
                ["나트륨", recipe.korean.sodiumMg, "mg"],
              ] as const).map(([label, value, unit]) => value !== null && (
                <div key={label}><dt>{label}</dt><dd>{value} {unit}</dd></div>
              ))}
            </dl>
          )}

          {!!recipe.notion?.photos?.length && (
            <section className="flex min-w-0 flex-col gap-2">
              <h3 className="text-sm font-semibold text-ink">레시피 사진</h3>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {recipe.notion.photos.map((photo, index) => (
                  <a key={photo} href={photo} target="_blank" rel="noreferrer"
                    aria-label={`레시피 사진 ${index + 1} 크게 보기`}
                    className="block h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-cream">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {recipe.ingredients.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-[14px] font-medium text-stone">재료</span>
              <div className="flex flex-wrap gap-1.5">
                {recipe.ingredients.map((ing, i) => (
                  <span
                    key={`${ing}-${i}`}
                    className="rounded-full bg-cream px-2.5 py-1 text-[14px] text-ink"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {!!recipe.notion?.measuredIngredients?.length && (
            <div className="rounded-xl bg-cream p-3">
              <h3 className="mb-2 text-sm font-semibold text-ink">
                {recipe.notion.quantitySource?.related ? "참고 레시피 재료 분량" : "원문 재료 분량"}
              </h3>
              {recipe.notion.quantitySource && (
                <p className="mb-2 text-sm text-stone">
                  {recipe.notion.quantitySource.servings && <span>{recipe.notion.quantitySource.servings} · </span>}
                  <a href={recipe.notion.quantitySource.url} target="_blank" rel="noreferrer" className="underline">분량 출처 보기</a>
                </p>
              )}
              <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
                {recipe.notion.measuredIngredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}
              </ul>
            </div>
          )}

          {recipe.steps.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="text-[14px] font-medium text-stone">조리 단계</span>
              {recipe.steps.map((step, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <p className="flex items-start gap-2 text-[16px] leading-relaxed text-ink">
                    <span className="shrink-0 text-sm font-semibold leading-relaxed text-stone">{i + 1}.</span>
                    <span>{step.text}</span>
                  </p>
                  {step.image && (
                    <a href={step.image} target="_blank" rel="noreferrer" aria-label={`${i + 1}단계 사진 크게 보기`}
                      className="flex h-40 items-center justify-center rounded-lg bg-cream sm:h-56">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={step.image} alt="" loading="lazy" className="h-full w-full rounded-lg object-contain" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {!!recipe.notion?.originalSteps?.length && (
            <details className="rounded-xl border border-border-light p-3 text-sm text-ink">
              <summary className="cursor-pointer font-semibold">원문 조리 설명 더 보기</summary>
              <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
                {recipe.notion.originalSteps.map((step, index) => <li key={index}>{step}</li>)}
              </ol>
            </details>
          )}

          {recipe.tip && (
            <p className="rounded-xl bg-cream px-3 py-2.5 text-[14px] text-stone">
              💡 {recipe.tip}
            </p>
          )}

          <button
            onClick={handleAddToToday}
            disabled={isAdding}
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-ink text-[17px] font-medium text-cream disabled:opacity-60"
          >
            {isAdding && <IconLoader2 size={16} className="animate-spin" />}
            {onFillFromRecipe ? "이 레시피로 채우기" : (recipe.notion || recipe.korean) ? "식단에 넣기" : "오늘 메뉴로 추가하기"}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
