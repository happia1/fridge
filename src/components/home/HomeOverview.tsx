import type { ReactNode } from "react";

export function HomeOverview({
  meals,
  schedule,
  shopping,
  notes,
}: {
  meals: ReactNode;
  schedule: ReactNode;
  shopping: ReactNode;
  notes: ReactNode;
}) {
  const panel = "min-w-0 border-t border-border-light py-3 min-[520px]:min-h-40";

  return (
    <div className="grid gap-x-6 gap-y-2 min-[520px]:auto-rows-fr min-[520px]:grid-cols-2 [&_[data-section-label]]:text-base [&_[data-section-label]]:font-medium [&_[data-section-label]]:tracking-[-0.015em] [&_[data-section-label]]:text-ink">
      <div className={panel}>{meals}</div>
      <div className={panel}>{schedule}</div>
      <div className={`${panel} min-[520px]:col-start-2 min-[520px]:row-start-2`}>{shopping}</div>
      <div className={`${panel} min-[520px]:col-start-1 min-[520px]:row-start-2`}>{notes}</div>
    </div>
  );
}
