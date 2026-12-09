"use client";

import { useState } from "react";
import Link from "next/link";
import { IconBell } from "@tabler/icons-react";
import type { WeatherData } from "@/lib/weather";
import { AppShortcuts } from "@/components/home/AppShortcuts";
import { HomeClockWeather } from "@/components/home/HomeClockWeather";
import { Avatar } from "@/components/ui/Avatar";
import { AVATAR_SIZE } from "@/lib/uiTokens";
import { mirror } from "@/lib/homeTheme";
import { NoticeDetailSheet } from "@/components/board/NoticeDetailSheet";
import { PinnedNoticeBanner } from "@/components/home/PinnedNoticeBanner";
import type { WorkspaceMemberInfo } from "@/lib/members";
import type { Notice, NoticeComment } from "@/types";

export interface FamilyMemberStatus {
  id: string;
  display_name: string;
  avatar_color: string;
  avatar_text_color: string;
  avatar_image_url: string | null;
  emoji: string;
  statusText: string;
  routineUrl?: string;
}

export function HomeHeader({
  familyStatus,
  weather,
  nowIso,
  pinnedMemos,
  workspaceId,
  currentUserId,
  membersById,
  commentsByNotice,
  diaryUrl,
  ledgerUrl,
}: {
  familyStatus: FamilyMemberStatus[];
  weather: WeatherData | null;
  nowIso: string;
  /** 게시판(메모)에서 상단 고정한 글 — 카드형 배너(PinnedNoticeBanner)로 표시. 없으면
   * 이 영역 자체를 렌더하지 않는다(자리 미리 확보 안 함, placeholder 없이 빈 여백 유지). */
  pinnedMemos: Notice[];
  workspaceId: string;
  currentUserId: string;
  membersById: Record<string, WorkspaceMemberInfo>;
  commentsByNotice: Record<string, NoticeComment[]>;
  diaryUrl?: string;
  ledgerUrl?: string;
}) {
  const [openMemo, setOpenMemo] = useState<Notice | null>(null);

  return (
    <div className="flex flex-col gap-3">
      <HomeClockWeather nowIso={nowIso} weather={weather} />
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div aria-label="가족 상태" className="scrollbar-hide flex min-w-0 flex-1 items-center gap-4 overflow-x-auto">
          {familyStatus.map((m) => (
            <Link
              key={m.id}
              href={m.routineUrl ?? `/schedule?view=day&member=${m.id}`}
              className="flex shrink-0 items-center gap-1.5"
            >
              <Avatar
                name={m.display_name}
                color={m.avatar_color}
                textColor={m.avatar_text_color}
                imageUrl={m.avatar_image_url}
                size={AVATAR_SIZE.mirror}
              />
              <span className={`whitespace-nowrap text-[14px] ${mirror.secondary}`}>
                {m.display_name} {m.statusText}
              </span>
            </Link>
          ))}
        </div>
        <Link href="/notifications" aria-label="알림" className="grid size-11 shrink-0 place-items-center">
          <IconBell size={20} className={mirror.secondary} />
        </Link>
      </div>

      <AppShortcuts diaryUrl={diaryUrl} ledgerUrl={ledgerUrl} />

      <PinnedNoticeBanner memos={pinnedMemos} membersById={membersById} onSelect={setOpenMemo} />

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
