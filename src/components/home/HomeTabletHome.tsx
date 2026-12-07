"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { WeatherData } from "@/lib/weather";
import { solarToLunar } from "@/lib/lunar";
import { WEEKDAY_LABEL } from "@/lib/date";
import { Avatar } from "@/components/ui/Avatar";
import { AVATAR_SIZE } from "@/lib/uiTokens";
import { mirror } from "@/lib/homeTheme";
import { NoticeDetailSheet } from "@/components/board/NoticeDetailSheet";
import { PinnedNoticeBanner } from "@/components/home/PinnedNoticeBanner";
import { HomePhotoFrame } from "@/components/home/HomePhotoFrame";
import { AppShortcuts } from "@/components/home/AppShortcuts";
import type { FamilyMemberStatus } from "@/components/home/HomeHeader";
import type { WorkspaceMemberInfo } from "@/lib/members";
import type { Notice, NoticeComment } from "@/types";

function formatDate(date: Date) {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return `${m}. ${d}. ${WEEKDAY_LABEL[date.getDay()]}요일`;
}

function TabletWeather({ weather }: { weather: WeatherData | null }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-1.5">
        {/* 특대(시계·온도)는 이미 커서 전역 1.2배가 아니라 1.1배만 적용 */}
        <span className={`text-[42px] font-light leading-none ${mirror.primary}`}>
          {weather ? `${weather.tempC}°` : "-°"}
        </span>
        {weather && <span className="text-[22px] leading-none">{weather.icon}</span>}
      </div>
      {weather && (
        <span className={`text-[14px] ${mirror.muted}`}>
          {weather.description}
          {weather.tempMinC !== null && weather.tempMaxC !== null
            ? ` · 최저 ${weather.tempMinC}° 최고 ${weather.tempMaxC}°`
            : ""}
        </span>
      )}
      <span className={`text-[12px] ${mirror.muted}`}>{weather ? weather.location : "서울 강동구"}</span>
    </div>
  );
}

function TabletClock({ nowIso }: { nowIso: string }) {
  const [now, setNow] = useState(() => new Date(nowIso));

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const hours = now.getHours();
  const period = hours < 12 ? "AM" : "PM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  const lunar = solarToLunar(now);

  return (
    <div className="flex flex-col items-start gap-2">
      <p className="leading-none">
        <span className={`mr-1.5 text-[17px] font-normal ${mirror.secondary}`}>{period}</span>
        {/* 특대(시계) — 1.1배만 */}
        <span className={`text-[59px] font-light tracking-tight ${mirror.primary}`}>
          {hour12}:{String(now.getMinutes()).padStart(2, "0")}
        </span>
      </p>
      <span className={`text-[16px] tracking-wide ${mirror.secondary}`}>
        {formatDate(now)}
        {lunar && <span className={mirror.muted}> · 음력 {lunar.month}.{lunar.day}</span>}
      </span>
    </div>
  );
}

function TabletFamilyList({ familyStatus }: { familyStatus: FamilyMemberStatus[] }) {
  if (familyStatus.length === 0) return null;
  return (
    <div className={`flex flex-col gap-1.5 border-b pb-3 ${mirror.hairline}`}>
      <span className={mirror.label}>가족</span>
      {familyStatus.map((m) => (
        <Link key={m.id} href={`/schedule?view=day&member=${m.id}`} className="flex items-center gap-2 py-0.5">
          <Avatar
            name={m.display_name}
            color={m.avatar_color}
            textColor={m.avatar_text_color}
            imageUrl={m.avatar_image_url}
            size={AVATAR_SIZE.mirror}
          />
          <span className={`w-12 shrink-0 truncate text-[14px] ${mirror.primary}`}>{m.display_name}</span>
          <span className={`truncate text-[14px] ${mirror.secondary}`}>{m.statusText}</span>
        </Link>
      ))}
    </div>
  );
}

function TabletLatestNote({
  note,
  author,
  onOpen,
}: {
  note: Notice | null;
  author: string;
  onOpen: () => void;
}) {
  if (!note) return null;
  return (
    <button onClick={onOpen} className={`flex flex-col gap-1 border-b py-3 text-left ${mirror.hairline}`}>
      <span className={mirror.label}>쪽지</span>
      <p className={`line-clamp-2 text-[14px] leading-relaxed ${mirror.primary}`}>{note.content}</p>
      <span className={`text-[11px] ${mirror.muted}`}>{author}</span>
    </button>
  );
}

export function HomeTabletHome({
  familyStatus,
  weather,
  nowIso,
  pinnedMemos,
  stickers,
  workspaceId,
  currentUserId,
  membersById,
  commentsByNotice,
  mealTodaySection,
  scheduleTodaySection,
  photoUrls,
  shoppingSection,
  diaryUrl,
  ledgerUrl,
}: {
  familyStatus: FamilyMemberStatus[];
  weather: WeatherData | null;
  nowIso: string;
  pinnedMemos: Notice[];
  /** "하고싶은 말" 스티커 전체 목록(최신순) — 이 화면은 그중 최신 1건만 보여준다. */
  stickers: Notice[];
  workspaceId: string;
  currentUserId: string;
  membersById: Record<string, WorkspaceMemberInfo>;
  commentsByNotice: Record<string, NoticeComment[]>;
  mealTodaySection: React.ReactNode;
  scheduleTodaySection: React.ReactNode;
  photoUrls: string[];
  shoppingSection: React.ReactNode;
  diaryUrl?: string;
  ledgerUrl?: string;
}) {
  const [openMemo, setOpenMemo] = useState<Notice | null>(null);

  const latestNote = stickers[0] ?? null;
  const noteAuthor = latestNote?.created_by
    ? membersById[latestNote.created_by]?.display_name ?? "가족"
    : "가족";

  const leftColumn = (
    <>
      <TabletFamilyList familyStatus={familyStatus} />
      <TabletLatestNote note={latestNote} author={noteAuthor} onOpen={() => latestNote && setOpenMemo(latestNote)} />
      <PinnedNoticeBanner memos={pinnedMemos} membersById={membersById} onSelect={setOpenMemo} />
    </>
  );

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-2 pb-5 sm:px-4 [&_[data-section-label]]:text-sm [&_[data-section-label]]:text-ink">
        <header className="flex items-start justify-between gap-4">
          <TabletClock nowIso={nowIso} />
          <TabletWeather weather={weather} />
        </header>
        <AppShortcuts diaryUrl={diaryUrl} ledgerUrl={ledgerUrl} />
        <div className={`grid grid-cols-2 gap-4 border-y py-4 sm:gap-8 ${mirror.hairline}`}>
          <div className="min-w-0">{mealTodaySection}</div>
          <div className="min-w-0">{scheduleTodaySection}</div>
        </div>
        <div className="grid grid-cols-2 items-start gap-4 sm:gap-8">
          <div className="min-w-0">
            {photoUrls.length ? (
              <div className="h-36 overflow-hidden rounded-xl sm:h-44">
                <HomePhotoFrame photoUrls={photoUrls} />
              </div>
            ) : (
              <Link href="/settings" className={`inline-flex min-h-11 items-center text-sm ${mirror.secondary}`}>
                가족 사진 추가
              </Link>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-2">{leftColumn}</div>
        </div>
        <div className={`border-t pt-4 ${mirror.hairline}`}>{shoppingSection}</div>
      </div>
      <NoticeDetailSheet
        notice={openMemo}
        onClose={() => setOpenMemo(null)}
        workspaceId={workspaceId}
        currentUserId={currentUserId}
        membersById={membersById}
        commentsByNotice={commentsByNotice}
      />
    </div>
  );
}
