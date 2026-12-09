import { getRecipeNotes } from "@/app/(main)/food/actions";
import { getDailyRecommendedRecipe, isFoodSafetyRecipeEnabled } from "@/lib/foodSafetyRecipe";
import { requireWorkspaceContext } from "@/lib/workspace";
import { toDateStr } from "@/lib/date";
import { notFound } from "next/navigation";
import type { NormalizedRecipe } from "@/lib/foodSafetyRecipe";
import { AddMealScreen } from "@/components/food/AddMealScreen";
import type { FridgeItem } from "@/types";

export default async function AddMealPage({
  searchParams,
}: {
  searchParams: Promise<{
    date?: string;
    menu?: string;
    notionRecipe?: string;
    koreanRecipe?: string;
    /** 추천 레시피 상세/레시피(내부) 검색 결과의 "오늘 메뉴로 추가하기"에서 넘어온 프리필 —
     * recipeImage는 이미 우리 Storage로 복사된 URL, recipeIngredients는 쉼표 구분,
     * recipeMemo는 조리 단계 요약(줄바꿈 포함) 그대로. */
    recipeImage?: string;
    recipeIngredients?: string;
    recipeMemo?: string;
  }>;
}) {
  const { date, menu, recipeImage, recipeIngredients, recipeMemo, notionRecipe, koreanRecipe } = await searchParams;
  const { supabase, workspaceId } = await requireWorkspaceContext();

  const [{ data: fridgeItems }, recommendedRecipe, recipeNotes] = await Promise.all([
    supabase
      .from("fridge_item")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false }),
    isFoodSafetyRecipeEnabled() ? getDailyRecommendedRecipe(toDateStr(new Date())).catch(() => null) : null,
    getRecipeNotes(workspaceId).catch(() => ({ favorites: [], recent: [] })),
  ]);

  let recipe: NormalizedRecipe | undefined;
  const savedRecipeId = koreanRecipe ?? notionRecipe;
  if (savedRecipeId) {
    const { data, error } = await supabase
      .from("recipe_note")
      .select("data")
      .eq("workspace_id", workspaceId)
      .eq("source", koreanRecipe ? "korean" : "notion")
      .eq("external_id", savedRecipeId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) notFound();
    recipe = data.data as NormalizedRecipe;
  }

  return (
    <AddMealScreen
      workspaceId={workspaceId}
      catalog={{ recommendedRecipe, recipeNotesCount: recipeNotes.favorites.length }}
      defaultDate={date ?? toDateStr(new Date())}
      defaultMenu={recipe?.name ?? menu}
      prefillImageUrl={recipe?.image ?? recipeImage}
      prefillIngredients={recipe?.ingredients ?? recipeIngredients?.split(",").filter(Boolean)}
      prefillMemo={recipe ? recipe.steps.slice(0, 3).map((step) => step.text).join("\n") : recipeMemo}
      prefillRecipeUrl={recipe?.notion?.reference ?? recipe?.notion?.sourceUrl ?? recipe?.notion?.pageUrl ?? recipe?.korean?.sourceUrl}
      fridgeItems={(fridgeItems as FridgeItem[]) ?? []}
    />
  );
}
