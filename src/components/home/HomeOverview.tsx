import type { ReactNode } from "react";
import { mirror } from "@/lib/homeTheme";

export function HomeOverview({
  meals,
  schedule,
  shopping,
}: {
  meals: ReactNode;
  schedule: ReactNode;
  shopping: ReactNode;
}) {
  return (
    <div className="grid items-start gap-5 min-[520px]:grid-cols-2 sm:gap-8">
      <div className="min-w-0">{meals}</div>
      <div className="flex min-w-0 flex-col gap-3">
        {shopping}
        <div className={`border-t pt-3 ${mirror.hairline}`}>{schedule}</div>
      </div>
    </div>
  );
}
