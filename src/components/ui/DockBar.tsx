"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconHome, IconToolsKitchen2, IconCalendar, IconLayoutBoard, IconChecklist, IconNotebook, IconWallet } from "@tabler/icons-react";
import { mirror } from "@/lib/homeTheme";

const TABS = [
  { href: "/home", label: "홈", icon: IconHome },
  { href: "/food", label: "식탁", icon: IconToolsKitchen2 },
  { href: "/board", label: "게시판", icon: IconLayoutBoard },
  { href: "/schedule", label: "일정", icon: IconCalendar },
];

const DIARY_TABS = [
  { href: "/schedule", label: "달력", icon: IconCalendar },
  { href: "/schedule/tasks", label: "할 일", icon: IconChecklist },
  { href: "/schedule/diary", label: "다이어리", icon: IconNotebook },
];

export function DockBar({ diaryUrl, diary = false, fridgeUrl, ledgerUrl }: {
  diaryUrl?: string;
  diary?: boolean;
  fridgeUrl?: string;
  ledgerUrl?: string;
}) {
  const pathname = usePathname();

  const tabs = diary ? [...DIARY_TABS, ...(fridgeUrl ? [{ href: fridgeUrl, label: "냉장고", icon: IconHome }] : [])] : [...TABS, ...(ledgerUrl ? [{ href: ledgerUrl, label: "조용한 장부", icon: IconWallet }] : [])];

  return (
    <nav aria-label={diary ? "느린 달력 탭" : "냉장고 탭"}
      className="fixed inset-x-0 bottom-0 z-40 flex h-[var(--dock-h)] items-center gap-1 border-t border-border-light bg-cream px-2 pb-[env(safe-area-inset-bottom)]"
    >
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (!diary && pathname.startsWith(`${href}/`));
        return (
          <Link
            aria-current={active ? "page" : undefined}
            key={href}
            href={!diary && href === "/schedule" && diaryUrl ? `${diaryUrl}/schedule` : href}
            className={`relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey ${
              active ? `bg-surface ${mirror.primary}` : mirror.secondary
            }`}
          >
            <Icon size={20} stroke={1.7} aria-hidden />
            {active && <span aria-hidden className="absolute right-2 top-2 size-1.5 rounded-full bg-honey" />}
            <span className="w-full truncate text-xs font-medium leading-tight">{!diary && href === "/schedule" && diaryUrl ? "느린 달력" : label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
