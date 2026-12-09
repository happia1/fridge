import { redirect } from "next/navigation";
import { requireWorkspaceContext, getNutritionDisplayEnabled } from "@/lib/workspace";
import { getWeekDates, toDateStr } from "@/lib/date";
import { getFrequentMenus } from "@/lib/mealUtils";
import { getWorkspaceMembers } from "@/lib/members.server";
import { getTopFrequentMenus } from "@/app/(main)/food/actions";
import { WeekCalendar } from "@/components/food/WeekCalendar";
import { MealVoteCard } from "@/components/food/MealVoteCard";
import { FrequentMenuSection } from "@/components/food/FrequentMenuSection";
import { SuggestionSection } from "@/components/food/SuggestionSection";
import { MealListSection, type MealRow } from "@/components/food/MealListSection";
import { TabPageFrame } from "@/components/ui/TabPageFrame";
import { ScrollRegion } from "@/components/ui/ScrollRegion";

export default async function FoodPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; panel?: string }>;
}) {
  const { date, panel } = await searchParams;
  if (panel === "shopping") redirect("/shopping");
  const { supabase, user, workspaceId } = await requireWorkspaceContext();

  const selectedDate = date ?? toDateStr(new Date());
  const weekDates = getWeekDates(new Date(selectedDate));

  const [
    members,
    { data: weekMeals },
    { data: dayMeals },
    { data: mealHistory },
    { data: voteRows },
    topMenus,
    nutritionEnabled,
  ] = await Promise.all([
    getWorkspaceMembers(workspaceId),
    supabase
      .from("meal")
      .select("date")
      .eq("workspace_id", workspaceId)
      .gte("date", weekDates[0])
      .lte("date", weekDates[6]),
    supabase
      .from("meal")
      .select("*, meal_participation(user_id, status)")
      .eq("workspace_id", workspaceId)
      .eq("date", selectedDate)
      .order("created_at", { ascending: true }),
    // 오늘의 제안 카드("늘 먹던 메뉴")·룰렛 후보 풀에 쓰는 최근 200건 빈도 집계용(getFrequentMenus).
    supabase
      .from("meal")
      .select("main_menu, date")
      .eq("workspace_id", workspaceId)
      .order("date", { ascending: false })
      .limit(200),
    supabase
      .from("meal_vote")
      .select("*, meal_vote_ballot(*)")
      .eq("workspace_id", workspaceId)
      .eq("date", selectedDate)
      .order("created_at", { ascending: false })
      .limit(1),
    getTopFrequentMenus(workspaceId).catch(() => null),
    getNutritionDisplayEnabled(workspaceId),
  ]);

  const datesWithMeals = new Set((weekMeals ?? []).map((m) => m.date));
  const frequentMenus = getFrequentMenus(mealHistory ?? []);
  const todayVote = voteRows?.[0] ?? null;
  // 진행 중인 투표가 있으면 같은 날짜에 새 투표를 또 만들 수 없게 막는 용도 (결과 카드는 마감 여부와 무관하게 표시)
  const blockingVote = todayVote && !todayVote.is_closed ? todayVote : null;

  return (
    <TabPageFrame className="mx-auto w-full max-w-4xl gap-4 px-4 pt-6">
      <h1 className="shrink-0 text-[22px] font-semibold tracking-tight text-ink">식탁</h1>
      <div className="shrink-0">
        <WeekCalendar
          weekDates={weekDates}
          selectedDate={selectedDate}
          datesWithMeals={datesWithMeals}
        />
      </div>

      <ScrollRegion className="flex flex-col gap-4 pb-6">
        {todayVote && (
          <MealVoteCard vote={todayVote} workspaceId={workspaceId} currentUserId={user.id} />
        )}

        <MealListSection
          key={selectedDate}
          meals={(dayMeals ?? []) as MealRow[]}
          members={members}
          currentUserId={user.id}
          nutritionEnabled={nutritionEnabled}
          workspaceId={workspaceId}
          selectedDate={selectedDate}
          frequentMenus={frequentMenus}
          activeVote={blockingVote}
        />

        <SuggestionSection
          workspaceId={workspaceId}
          selectedDate={selectedDate}
          frequentMenus={frequentMenus}
          activeVote={blockingVote}
        />
        <FrequentMenuSection menus={topMenus} selectedDate={selectedDate} />
      </ScrollRegion>
    </TabPageFrame>
  );
}
