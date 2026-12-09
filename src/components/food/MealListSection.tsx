"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { MealCard, type MealCardParticipant } from "@/components/food/MealCard";
import { MealEmptyState } from "@/components/food/MealEmptyState";
import { MealNutritionSummary } from "@/components/food/MealNutritionSummary";
import type { Meal, MealVote } from "@/types";
import type { WorkspaceMemberInfo } from "@/lib/members";

const MEALS_PER_PAGE = 2;

export interface MealRow extends Meal {
  meal_participation?: { user_id: string; status: boolean | null }[];
}

export function MealListSection({
  meals,
  selectedDate,
  workspaceId,
  frequentMenus,
  activeVote,
  members,
  currentUserId,
  nutritionEnabled = true,
}: {
  meals: MealRow[];
  selectedDate: string;
  workspaceId: string;
  frequentMenus: string[];
  activeVote: MealVote | null;
  members: WorkspaceMemberInfo[];
  currentUserId: string;
  nutritionEnabled?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const pages = Array.from({ length: Math.ceil(meals.length / MEALS_PER_PAGE) }, (_, index) =>
    meals.slice(index * MEALS_PER_PAGE, (index + 1) * MEALS_PER_PAGE)
  );
  const move = (direction: -1 | 1) => {
    const list = track.current;
    if (list) list.scrollBy({ left: direction * list.clientWidth });
  };

  const renderMeal = (meal: MealRow, i: number) => {
    const participation = meal.meal_participation ?? [];
    const participants: MealCardParticipant[] = participation
      .filter((p) => p.status === true)
      .map((p) => {
        const m = members.find((mm) => mm.user_id === p.user_id);
        return {
          user_id: p.user_id,
          display_name: m?.display_name ?? "가족",
          avatar_color: m?.avatar_color ?? "#E1F5EE",
          avatar_text_color: m?.avatar_text_color ?? "#0F6E56",
          avatar_image_url: m?.avatar_image_url ?? null,
        };
      });
    const myParticipation =
      participation.find((p) => p.user_id === currentUserId)?.status ?? null;

    return (
      <div key={meal.id} className={i > 0 ? "border-t border-border-light" : ""}>
        <MealCard
          meal={meal}
          participants={participants}
          myParticipation={myParticipation}
          nutritionEnabled={nutritionEnabled}
        />
      </div>
    );
  };

  return (
    <section aria-label="식단" className="flex h-[21rem] min-w-0 shrink-0 flex-col rounded-2xl border border-border-light bg-surface px-3 py-2">
      <header className="flex min-h-11 shrink-0 items-center justify-between gap-2 border-b border-border-light">
        <h2 className="text-base font-semibold text-ink">식단</h2>
        <Link href={`/food/add?date=${selectedDate}`} className="flex min-h-11 items-center text-sm font-medium text-honey">
          + 끼니 추가
        </Link>
      </header>
      {pages.length ? (
        <div
          ref={track}
          tabIndex={pages.length > 1 ? 0 : undefined}
          aria-label="끼니 목록"
          onScroll={(event) => {
            const list = event.currentTarget;
            setPage(Math.round(list.scrollLeft / list.clientWidth));
          }}
          className="scrollbar-hide flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto"
        >
          {pages.map((entries) => (
            <div key={entries[0].id} className="scrollbar-hide w-full min-w-0 shrink-0 snap-start overflow-y-auto">
              {entries.map(renderMeal)}
            </div>
          ))}
        </div>
      ) : (
        <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto">
          <MealEmptyState workspaceId={workspaceId} selectedDate={selectedDate} frequentMenus={frequentMenus} activeVote={activeVote} />
        </div>
      )}
      <footer className="flex min-h-11 shrink-0 items-center justify-between gap-2 border-t border-border-light">
        {nutritionEnabled && meals.length > 0 && <MealNutritionSummary meals={meals} />}
        {pages.length > 1 && (
          <div className="ml-auto flex items-center gap-1 text-xs text-stone">
            <button type="button" onClick={() => move(-1)} disabled={page === 0} aria-label="이전 끼니" className="grid size-11 place-items-center disabled:opacity-40">
              <IconChevronLeft size={17} aria-hidden />
            </button>
            <span aria-live="polite" className="tabular-nums">{page + 1} / {pages.length}</span>
            <button type="button" onClick={() => move(1)} disabled={page >= pages.length - 1} aria-label="다음 끼니" className="grid size-11 place-items-center disabled:opacity-40">
              <IconChevronRight size={17} aria-hidden />
            </button>
          </div>
        )}
      </footer>
    </section>
  );
}
