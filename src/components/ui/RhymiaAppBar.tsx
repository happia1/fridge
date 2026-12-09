import { IconCalendar, IconFridge, IconWallet } from "@tabler/icons-react";

export function RhymiaAppBar({ diary }: { diary: boolean }) {
  const apps = [
    { origin: diary ? process.env.FRIDGE_HOME_URL : process.env.FRIDGE_DIARY_URL,
      path: diary ? "/home" : "/schedule",
      label: diary ? "따듯한 냉장고" : "느린 달력",
      icon: diary ? IconFridge : IconCalendar },
    { origin: process.env.FRIDGE_LEDGER_URL, path: "/", label: "조용한 장부", icon: IconWallet },
  ];

  return (
    <header className="sticky top-[var(--app-top-inset)] z-30 flex h-[var(--app-bar-h)] items-center justify-between gap-2 border-b border-border-light bg-cream px-4 sm:px-6">
      <span className="min-w-0 truncate text-base font-semibold text-ink">{diary ? "느린 달력" : <IconFridge size={24} stroke={1.75} role="img" aria-label="따듯한 냉장고" />}</span>
      <nav aria-label="앱 전환" className="flex shrink-0 items-center gap-1">
        {apps.map(({ origin, path, label, icon: Icon }) => origin && (
          <a key={label} href={origin.replace(/\/$/, "") + path} aria-label={label} title={label}
            className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-ink hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey">
            <Icon aria-hidden="true" size={20} stroke={1.75} />
            {Icon === IconCalendar && <span className="hidden text-sm sm:inline">{label}</span>}
          </a>
        ))}
      </nav>
    </header>
  );
}
