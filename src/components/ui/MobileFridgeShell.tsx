"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { IconCalendar, IconChevronRight, IconHome, IconFridge, IconMenu2, IconToolsKitchen2, IconShoppingCart, IconLayoutBoard, IconPlus, IconSettings, IconWallet } from "@tabler/icons-react";
import { Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from "react";
import { useDeviceLayout } from "@/lib/useDeviceLayout";
import { DockBar } from "./DockBar";

export function MobileFridgeShell({ appBar, children, diary, diaryUrl, ledgerUrl }: {
  appBar: ReactNode;
  children: ReactNode;
  diary: boolean;
  diaryUrl?: string;
  ledgerUrl?: string;
}) {
  const { layout } = useDeviceLayout();
  const mobile = !diary && layout === "mobile";
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);

  const trigger = useRef<HTMLButtonElement>(null);
  const panelGesture = useRef<{ x: number; y: number } | null>(null);
  const openMenu = () => {
    if (!dialog.current?.open) dialog.current?.showModal();
  };
  const closeMenu = () => dialog.current?.close();

  useEffect(() => {
    closeMenu();
  }, [pathname, mobile]);

  function startSwipe(event: TouchEvent) {
    const touch = event.touches[0];
    gesture.current = event.touches.length === 1 && touch.clientX <= 28 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function endSwipe(event: TouchEvent) {
    const start = gesture.current;
    gesture.current = null;
    if (!start || dialog.current?.open) return;
    const touch = event.changedTouches[0];
    const distance = touch.clientX - start.x;
    if (distance >= 46 && distance > Math.abs(touch.clientY - start.y) * 1.5) openMenu();
  }

  return (
    <div className="min-h-screen bg-cream pb-[var(--dock-h)] pt-[var(--app-top-inset)]"
      style={mobile ? { "--dock-h": "env(safe-area-inset-bottom, 0px)" } as CSSProperties : undefined}
      onTouchStart={mobile ? startSwipe : undefined}
      onTouchEnd={mobile ? endSwipe : undefined}
      onTouchCancel={() => { gesture.current = null; }}>
      {mobile ? (
        <header className="sticky top-[var(--app-top-inset)] z-30 grid h-[var(--app-bar-h)] grid-cols-[44px_1fr_44px] items-center bg-cream px-4">
          <button ref={trigger} type="button" aria-label="메뉴 열기" aria-haspopup="dialog" onClick={openMenu}
            className="grid min-h-11 place-items-center rounded-lg text-ink focus-visible:outline focus-visible:outline-honey">
            <IconMenu2 aria-hidden size={23} />
          </button>
          <span className="text-center text-sm font-semibold text-ink">따듯한 냉장고</span>
          <Link href="/food/add" aria-label="끼니 추가" className="grid size-11 place-items-center"><IconPlus size={21} aria-hidden /></Link>
        </header>
      ) : appBar}
      {children}
      {!mobile && <DockBar diary={diary} />}
      <dialog ref={dialog} aria-label="따듯한 냉장고 메뉴" onClose={() => trigger.current?.focus()}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(80vw,304px)] max-w-none border-r border-border-light bg-surface p-0 text-ink backdrop:bg-black/55"
        onClick={(event) => { if (event.target === event.currentTarget) closeMenu(); }}>
        <div className="flex h-full flex-col pt-[var(--app-top-inset)]" onTouchStart={(event) => {
          panelGesture.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
        }} onTouchEnd={(event) => {
          const start = panelGesture.current;
          panelGesture.current = null;
          const touch = event.changedTouches[0];
          if (start && start.x - touch.clientX >= 46 && start.x - touch.clientX > Math.abs(touch.clientY - start.y) * 1.5) closeMenu();
        }}>
          <header className="mx-3 flex min-h-12 shrink-0 items-center gap-1 border-b border-border-light px-1">
            <h2 className="flex min-w-0 flex-1 items-center gap-2 truncate text-sm font-semibold"><IconFridge aria-hidden size={18} className="shrink-0 text-honey" />따듯한 냉장고</h2>
            {([
              [diaryUrl && diaryUrl.replace(/\/$/, "") + "/schedule", "느린 달력", IconCalendar],
              [ledgerUrl, "조용한 장부", IconWallet],
              ["/settings", "가족 설정", IconSettings],
            ] as const).map(([href, label, Icon]) => href && (
              <a key={label} href={href} aria-label={label} title={label} onClick={closeMenu}
                className="grid min-h-11 min-w-11 place-items-center rounded-lg text-stone transition-colors hover:bg-cream hover:text-ink focus-visible:outline focus-visible:outline-honey">
                <Icon aria-hidden size={21} />
              </a>
            ))}
          </header>
          <Suspense fallback={null}><SidebarLinks diaryUrl={diaryUrl} onNavigate={closeMenu} /></Suspense>
          <DockBar inDrawer onNavigate={closeMenu} />
        </div>
      </dialog>
    </div>
  );
}


function SidebarLinks({ diaryUrl, onNavigate }: { diaryUrl?: string; onNavigate: () => void }) {
  const pathname = usePathname();
  const query = useSearchParams();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [pathname, query]);
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
  const date = pathname.startsWith("/food") ? query.get("date") || day : day;
  const current = pathname === "/board" ? pathname + hash : pathname === "/food/add" ? pathname + "?" + query.toString() + hash : pathname === "/shopping" && query.get("view") ? pathname + "?view=" + query.get("view") : pathname;
  const groups = [
    { title: "홈", Icon: IconHome, items: [
      ["오늘 뭐먹지", `/food?date=${day}`],
      ["오늘 뭐하지 ↗", diaryUrl && `${diaryUrl.replace(/\/$/, "")}/schedule?view=week&date=${day}`],
    ] },
    { title: "식탁", Icon: IconToolsKitchen2, items: [
      ["식단 기록", "/food"], ["레시피북", `/recipes?date=${encodeURIComponent(date)}`],
    ] },
    { title: "장바구니", Icon: IconShoppingCart, items: [
      ["집에 뭐 있지", "/shopping?view=stock"], ["장볼 것", "/shopping"], ["구매 기록", "/shopping?view=history"],
    ] },
    { title: "게시판", Icon: IconLayoutBoard, items: [
      ["하고싶은 말", "/board#sticky-notes"], ["메모/공지사항", "/board#board-memos"],
    ] },
  ];
  return (
    <nav aria-label="냉장고 화면" className="min-h-0 flex-1 overflow-y-auto px-3 py-1">
      {groups.map(({title, Icon, items}) => (
        <details open key={title} className="group border-b border-border-light last:border-0">
          <summary className="flex min-h-9 [@media(max-height:600px)]:min-h-7 cursor-pointer list-none items-center gap-2 px-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            <Icon size={18} aria-hidden />{title}<IconChevronRight size={14} aria-hidden className="ml-auto group-open:rotate-90" />
          </summary>
          <ul className="ml-4 border-l border-border-light pl-2">
            {items.map(([label, href]) => href && (
              <li key={label}><Link href={href} onClick={() => { setHash(new URL(href, window.location.href).hash); onNavigate(); }} aria-current={(current === href || (pathname === "/recipes" && href.startsWith("/recipes?"))) ? "page" : undefined}
                className="aria-[current=page]:text-honey flex min-h-10 items-center px-2 text-sm text-stone [@media(max-height:680px)]:min-h-9">{label}</Link></li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  );
}
