import type { ReactNode } from "react";
import { mirror } from "@/lib/homeTheme";

export function HomeOverview({
  meals,
  schedule,
  shopping,
  notes,
  fridge,
}: {
  meals: ReactNode;
  schedule: ReactNode;
  shopping: ReactNode;
  notes: ReactNode;
  fridge: ReactNode;
}) {
  const panel = `min-w-0 rounded-xl border bg-surface/60 p-3 min-[520px]:p-4 ${mirror.hairline}`;

  return (
    <div className="grid items-start gap-4 min-[520px]:grid-cols-[1.12fr_1fr] sm:gap-6 [&_[data-section-label]]:text-[17px] [&_[data-section-label]]:font-medium [&_[data-section-label]]:tracking-[-0.015em] [&_[data-section-label]]:text-ink">
      <div className={panel}>{meals}</div>
      <div className="flex min-w-0 flex-col gap-4">
        <div className={panel}>{shopping}</div>
        <div className={panel}>{schedule}</div>
      </div>
      <div className={panel}>{notes}</div>
      <div className={panel}>{fridge}</div>
    </div>
  );
}
