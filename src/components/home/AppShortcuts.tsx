"use client";

import { useEffect, useState } from "react";
import { IconApps, IconCalendar, IconPlus, IconSettings, IconWallet, IconX } from "@tabler/icons-react";
import { mirror } from "@/lib/homeTheme";

const key = "fridge-app-shortcuts";
const baseShortcuts = [
  { label: "느린 달력", href: "/schedule", icon: IconCalendar },
  { label: "설정", href: "/settings", icon: IconSettings },
];

type Shortcut = { label: string; href: string };

function isShortcut(value: unknown): value is Shortcut {
  if (!value || typeof value !== "object" || !("label" in value) || !("href" in value)) return false;
  if (typeof value.label !== "string" || !value.label.trim() || typeof value.href !== "string") return false;
  try {
    return ["http:", "https:"].includes(new URL(value.href).protocol);
  } catch {
    return false;
  }
}

export function AppShortcuts({ diaryUrl, ledgerUrl, customOnly = false }: { diaryUrl?: string; ledgerUrl?: string; customOnly?: boolean }) {
  const defaults = customOnly ? baseShortcuts.filter(({ href }) => href === "/settings") : (ledgerUrl
    ? [{ label: "조용한 장부", href: ledgerUrl, icon: IconWallet }, ...baseShortcuts]
    : baseShortcuts);
  const [apps, setApps] = useState<Shortcut[]>([]);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(saved)) setApps(saved.filter(isShortcut));
    } catch {
      // A browser with storage disabled can still use the built-in shortcuts.
    }
  }, []);

  function save(next: Shortcut[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setApps(next);
      setError("");
      return true;
    } catch {
      setError("이 브라우저에 바로가기를 저장할 수 없어요.");
      return false;
    }
  }

  return (
    <div>
      <nav aria-label="앱 바로가기" className="flex flex-wrap gap-2 sm:gap-3">
        {[...defaults, ...apps.map((app) => ({ ...app, icon: IconApps }))].map(({ label, href, icon: Icon }) => (
          <a key={href} href={href === "/schedule" && diaryUrl ? `${diaryUrl}/schedule` : href} className={`flex w-16 flex-col sm:w-[4.75rem] items-center gap-1 text-center text-xs ${mirror.primary}`}>
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-border-light bg-surface">
              <Icon size={22} stroke={1.75} />
            </span>
            <span className="w-full truncate">{label}</span>
          </a>
        ))}
        <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)}
          className={`flex w-16 flex-col sm:w-[4.75rem] items-center gap-1 text-xs ${mirror.secondary}`}>
          <span className="grid h-12 w-12 place-items-center rounded-xl border border-dashed border-border-light">
            <IconPlus size={22} />
          </span>
          앱 추가
        </button>
      </nav>
      {editing && (
        <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          const app = { label: String(data.get("label") ?? "").trim(), href: String(data.get("href") ?? "").trim() };
          if (!isShortcut(app) || [...defaults, ...apps].some(({ href }) => href === app.href)) {
            setError("중복되지 않는 http 또는 https 주소를 입력해 주세요.");
            return;
          }
          if (save([...apps, app])) form.reset();
        }}>
          <input name="label" aria-label="앱 이름" placeholder="앱 이름" required maxLength={24}
            className="min-h-11 w-28 rounded-lg border border-border-light bg-surface px-3 text-sm text-ink" />
          <input name="href" aria-label="앱 주소" placeholder="https://…" type="url" required
            className="min-h-11 min-w-36 flex-1 rounded-lg border border-border-light bg-surface px-3 text-sm text-ink" />
          <button className="min-h-11 px-3 text-sm text-ink">저장</button>
          <div className="flex w-full flex-wrap gap-3">
            {apps.map((app) => (
              <button type="button" key={app.href} aria-label={`${app.label} 삭제`}
                onClick={() => save(apps.filter(({ href }) => href !== app.href))}
                className="flex min-h-11 items-center gap-1 text-sm text-ink">
                {app.label}<IconX size={14} />
              </button>
            ))}
          </div>
          {error && <p role="alert" className="w-full text-sm text-ink">{error}</p>}
        </form>
      )}
    </div>
  );
}
