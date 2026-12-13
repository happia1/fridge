import type { NormalizedRecipe } from "./foodSafetyRecipe";

export function mealRecipeLink(recipe: NormalizedRecipe, date: string) {
  const query = new URLSearchParams({ date, [recipe.korean ? "koreanRecipe" : "notionRecipe"]: recipe.id });
  return `/food/add?${query}`;
}
