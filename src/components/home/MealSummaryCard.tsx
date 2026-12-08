"use client";

import Link from "next/link";
import { mirror } from "@/lib/homeTheme";
import { MealThumbnail } from "@/components/food/MealThumbnail";
import type { Meal } from "@/types";

export interface MealSummaryParticipant {
  user_id: string;
  display_name: string;
  avatar_color: string;
  avatar_text_color: string;
  avatar_image_url: string | null;
}

export interface MealSummaryItem extends Meal {
  participants: MealSummaryParticipant[];
}

export function MealSummaryCard({ meals }: { meals: MealSummaryItem[] }) {
  if (!meals.length) return null;

  return (
    <ul className="flex flex-col gap-3">
      {meals.slice(0, 3).map((meal) => (
        <li key={meal.id}>
          <Link href="/food" className={`flex min-w-0 items-center gap-3 rounded-xl border bg-cream p-2 hover:border-stone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey ${mirror.hairline}`}>
            <MealThumbnail meal={meal} className="h-14 w-14 sm:h-[72px] sm:w-[72px]" roundedClassName="rounded-lg" />
            <div className="min-w-0 space-y-1">
              <p className={`line-clamp-2 break-keep [overflow-wrap:anywhere] text-sm font-medium leading-snug ${mirror.primary}`}>
                {meal.main_menu}
              </p>
              <p className={`text-xs tabular-nums ${mirror.secondary}`}>
                {meal.tag} · {meal.type}
                {meal.type === "외식" && meal.reservation_time && ` · ${meal.reservation_time}`}
              </p>
              {meal.sides.length > 0 && <p className={`truncate text-xs ${mirror.secondary}`}>{meal.sides.join(", ")}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
