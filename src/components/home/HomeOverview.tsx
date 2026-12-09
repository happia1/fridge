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
  const panel = `min-w-0 border-t border-border-light py-3`;

  return (
    <div className="grid items-start gap-x-6 gap-y-1 min-[520px]:grid-cols-[1.12fr_1fr] [&_[data-section-label]]:text-base [&_[data-section-label]]:font-medium [&_[data-section-label]]:tracking-[-0.015em] [&_[data-section-label]]:text-ink">
      <div className="contents min-[520px]:flex min-[520px]:min-w-0 min-[520px]:flex-col min-[520px]:gap-1">
        <div className={panel}>{meals}</div>
        <div className={`order-last min-[520px]:order-none ${panel}`}>{notes}</div>
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <div className={panel}>{shopping}</div>
        <div className={panel}>{schedule}</div>
      </div>
    </div>
  );
}
