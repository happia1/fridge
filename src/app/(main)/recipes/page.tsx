import { getRecipeNotes } from "@/app/(main)/food/actions";
import { RecipeSection } from "@/components/food/RecipeSection";
import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { TabPageFrame } from "@/components/ui/TabPageFrame";
import { getDailyRecommendedRecipe, isFoodSafetyRecipeEnabled } from "@/lib/foodSafetyRecipe";
import { requireWorkspaceContext } from "@/lib/workspace";

export default async function RecipeBookPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { workspaceId } = await requireWorkspaceContext();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
  const { date = today } = await searchParams;
  const [recommended, notes] = await Promise.all([
    isFoodSafetyRecipeEnabled() ? getDailyRecommendedRecipe(today).catch(() => null) : null,
    getRecipeNotes(workspaceId).catch(() => ({ favorites: [] })),
  ]);
  return (
    <TabPageFrame className="mx-auto w-full max-w-4xl px-4 pt-6">
      <ScrollRegion className="pb-6">
        <RecipeSection workspaceId={workspaceId} selectedDate={date}
          recommendedRecipe={recommended} recipeNotesCount={notes.favorites.length} />
      </ScrollRegion>
    </TabPageFrame>
  );
}
