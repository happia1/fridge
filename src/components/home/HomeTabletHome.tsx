"use client";

import { useState } from "react";
import Link from "next/link";
import type { WeatherData } from "@/lib/weather";
import { HomeClockWeather } from "@/components/home/HomeClockWeather";
import { Avatar } from "@/components/ui/Avatar";
import { AVATAR_SIZE } from "@/lib/uiTokens";
import { mirror } from "@/lib/homeTheme";
import { NoticeDetailSheet } from "@/components/board/NoticeDetailSheet";
import { PinnedNoticeBanner } from "@/components/home/PinnedNoticeBanner";
import { HomeOverview } from "@/components/home/HomeOverview";
import { AppShortcuts } from "@/components/home/AppShortcuts";
import type { FamilyMemberStatus } from "@/components/home/HomeHeader";
import type { WorkspaceMemberInfo } from "@/lib/members";
import type { Notice, NoticeComment } from "@/types";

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
  fridgeStockSection,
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
  fridgeStockSection: React.ReactNode;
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
        <HomeClockWeather nowIso={nowIso} weather={weather} />
        <AppShortcuts diaryUrl={diaryUrl} ledgerUrl={ledgerUrl} />
        <div className={`border-y py-4 ${mirror.hairline}`}>
          <HomeOverview meals={mealTodaySection} schedule={scheduleTodaySection} shopping={shoppingSection} />
        </div>
        <div className="flex min-w-0 flex-col gap-2">{leftColumn}</div>
        {fridgeStockSection}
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
