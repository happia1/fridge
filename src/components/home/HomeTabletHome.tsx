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
        <Link key={m.id} href={m.routineUrl ?? `/schedule?view=day&member=${m.id}`} className="flex items-center gap-2 py-0.5">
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

export function HomeTabletHome({
  familyStatus,
  weather,
  nowIso,
  pinnedMemos,
  workspaceId,
  currentUserId,
  membersById,
  commentsByNotice,
  overview,
  diaryUrl,
  ledgerUrl,
}: {
  familyStatus: FamilyMemberStatus[];
  weather: WeatherData | null;
  nowIso: string;
  pinnedMemos: Notice[];
  workspaceId: string;
  currentUserId: string;
  membersById: Record<string, WorkspaceMemberInfo>;
  commentsByNotice: Record<string, NoticeComment[]>;
  overview: React.ReactNode;
  diaryUrl?: string;
  ledgerUrl?: string;
}) {
  const [openMemo, setOpenMemo] = useState<Notice | null>(null);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-2 pb-5 sm:px-4">
        <HomeClockWeather nowIso={nowIso} weather={weather} />
        <AppShortcuts diaryUrl={diaryUrl} ledgerUrl={ledgerUrl} />
        <div className="flex min-w-0 flex-col gap-2">
          <TabletFamilyList familyStatus={familyStatus} />
          <PinnedNoticeBanner memos={pinnedMemos} membersById={membersById} onSelect={setOpenMemo} />
        </div>
        {overview}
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
