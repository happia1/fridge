"use client";

import { useRef, useState } from "react";
import { IconNote } from "@tabler/icons-react";
import { mirror } from "@/lib/homeTheme";
import { SectionLabel } from "@/components/home/SectionLabel";
import { AddPostSheet } from "@/components/board/AddPostSheet";
import { NoticeDetailSheet } from "@/components/board/NoticeDetailSheet";
import type { Notice } from "@/types";
import type { WorkspaceMemberInfo } from "@/lib/members";

const STICKY_PREVIEW_COUNT = 3;

export function HomeStickySection({
  workspaceId,
  currentUserId,
  stickers,
  membersById,
}: {
  workspaceId: string;
  currentUserId: string;
  stickers: Notice[];
  membersById: Record<string, WorkspaceMemberInfo>;
}) {
  const [addingSticker, setAddingSticker] = useState(false);
  const [detailNotice, setDetailNotice] = useState<Notice | null>(null);
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const pages = Array.from(
    { length: Math.ceil(stickers.length / STICKY_PREVIEW_COUNT) },
    (_, page) => stickers.slice(page * STICKY_PREVIEW_COUNT, (page + 1) * STICKY_PREVIEW_COUNT)
  );

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el || el.clientWidth === 0) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <SectionLabel icon={<IconNote size={14} />} href="/board#sticky-notes" onAdd={() => setAddingSticker(true)} addLabel="하고싶은 말 작성">
        하고싶은 말
      </SectionLabel>
      <div className="min-w-0 pl-section-indent">
        {pages.length === 0 ? (
          <p className={`text-[14px] ${mirror.muted}`}>등록된 하고싶은 말이 없어요</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <div
              ref={containerRef}
              onScroll={handleScroll}
              aria-label="하고싶은 말 목록"
              tabIndex={pages.length > 1 ? 0 : undefined}
              className={pages.length > 1 ? "scrollbar-hide flex snap-x snap-mandatory overflow-x-auto" : ""}
            >
              {pages.map((page) => (
                <ul key={page[0].id} className="w-full min-w-0 shrink-0 snap-start divide-y divide-border-light">
                  {page.map((note) => (
                    <li key={note.id}>
                      <button
                        type="button"
                        onClick={() => setDetailNotice(note)}
                        className="flex min-h-11 w-full min-w-0 items-center gap-2 py-2 text-left focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-honey"
                      >
                        {note.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={note.image_url} alt="" loading="lazy" className="size-10 shrink-0 rounded object-cover" />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className={`line-clamp-2 break-words text-sm ${mirror.secondary}`}>{note.content}</span>
                          <span className={`block truncate text-xs ${mirror.muted}`}>
                            {membersById[note.created_by ?? ""]?.display_name ?? "가족"}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
            {pages.length > 1 && (
              <div className="flex flex-wrap">
                {pages.map((page, i) => (
                  <button
                    key={page[0].id}
                    type="button"
                    aria-label={`하고싶은 말 ${i + 1}페이지`}
                    aria-current={i === index ? "page" : undefined}
                    onClick={() => {
                      const container = containerRef.current;
                      container?.scrollTo({ left: i * container.clientWidth });
                    }}
                    className="grid size-11 place-items-center rounded-md focus-visible:outline focus-visible:outline-honey"
                  >
                    <span className={`h-1.5 rounded-full ${i === index ? "w-4 bg-honey" : `w-1.5 ${mirror.hairlineBg}`}`} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <AddPostSheet
        open={addingSticker}
        onClose={() => setAddingSticker(false)}
        workspaceId={workspaceId}
        currentUserId={currentUserId}
        fixedType="sticky"
      />

      <NoticeDetailSheet
        notice={detailNotice}
        onClose={() => setDetailNotice(null)}
        workspaceId={workspaceId}
        currentUserId={currentUserId}
        membersById={membersById}
      />
    </div>
  );
}
