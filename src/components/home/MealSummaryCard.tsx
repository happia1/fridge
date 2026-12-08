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
          <Link href="/food" className="flex min-w-0 items-center gap-3">
            <MealThumbnail meal={meal} className="h-14 w-14 sm:h-[72px] sm:w-[72px]" roundedClassName="rounded-lg" />
            <div className="min-w-0 space-y-0.5">
              <p className={`line-clamp-2 break-words text-[15px] font-medium leading-snug tracking-[-0.01em] sm:text-[17px] ${mirror.primary}`}>
                {meal.main_menu}
              </p>
              <p className={`text-xs ${mirror.secondary}`}>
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
