"use client";

import { useEffect, useState } from "react";
import { IconPin, IconPlus } from "@tabler/icons-react";
import { SectionExpand } from "@/components/ui/SectionExpand";
import { NoticeDetailSheet } from "@/components/board/NoticeDetailSheet";
import { NoticeDetailContent } from "@/components/board/NoticeDetailContent";
import { AddPostSheet } from "@/components/board/AddPostSheet";
import { formatPostTimestamp } from "@/lib/date";
import { mirror } from "@/lib/homeTheme";
import { useDeviceLayout } from "@/lib/useDeviceLayout";
import type { WorkspaceMemberInfo } from "@/lib/members";
import type { Notice, NoticeComment } from "@/types";

const POSTS_PREVIEW_COUNT = 5;
function StickerCard({ notice, authorName, onClick }: {
  notice: Notice;
  authorName: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick}
      className="flex min-h-28 w-36 shrink-0 snap-start flex-col gap-1 border-b border-border-light py-2 pr-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey">
      <span className="text-xs text-stone">{formatPostTimestamp(notice.created_at)}</span>
      {notice.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={notice.image_url} alt="" className="h-12 w-full rounded object-cover" />
      )}
      <span className="line-clamp-3 min-w-0 flex-1 whitespace-pre-wrap break-words text-sm leading-snug text-ink">{notice.content}</span>
      <span className="text-xs text-stone">{authorName}</span>
    </button>
  );
}

export function BoardSection({
  workspaceId,
  notices,
  currentUserId,
  membersById,
  commentsByNotice,
}: {
  workspaceId: string;
  notices: Notice[];
  currentUserId: string;
  membersById: Record<string, WorkspaceMemberInfo>;
  commentsByNotice: Record<string, NoticeComment[]>;
}) {
  const { layout } = useDeviceLayout();
  const [detail, setDetail] = useState<Notice | null>(null);
  const [addingSticky, setAddingSticky] = useState(false);
  const [addingPost, setAddingPost] = useState(false);
  // 태블릿 메모/공지사항 우측 패널에 표시할 선택된 글 — 목록(posts)이 바뀌어도(작성/삭제)
  // 계속 유효한 항목을 가리키도록 동기화한다.
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const stickers = notices.filter((n) => n.type === "sticky");
  // 고정(is_pinned)이 최우선 — 같으면 notices 원래 순서(작성일 최신순)를 그대로 유지한다
  // (정렬 안정성에 의존). 공지(notice) 타입은 폐지되어 메모로 통합됨(supabase/merge_notice_into_memo.sql).
  const posts = notices
    .filter((n) => n.type !== "sticky")
    .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));

  const authorOf = (userId: string | null) =>
    (userId && membersById[userId]) || null;

  useEffect(() => {
    if (posts.length === 0) {
      setSelectedPostId(null);
      return;
    }
    if (!posts.some((p) => p.id === selectedPostId)) setSelectedPostId(posts[0].id);
    // posts 원소가 갱신될 때마다(고정 토글 등) 재확인하되, 매번 첫 항목으로 되돌리지는
    // 않도록 selectedPostId 자체는 의존성에서 뺀다(위 조건으로 이미 충분히 처리됨).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts]);

  const selectedPost = posts.find((p) => p.id === selectedPostId) ?? null;

  const renderPost = (n: Notice, i: number) => (
    <div
      key={n.id}
      onClick={() => setDetail(n)}
      className={`flex cursor-pointer items-center gap-2.5 py-1 text-left ${
        i > 0 ? "border-t border-border-light" : ""
      }`}
    >
      {n.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={n.image_url} alt="" className="h-10 w-10 shrink-0 rounded-sm object-cover" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {n.title && (
          <span className={`truncate text-sm font-medium ${n.is_pinned ? "text-honey" : "text-ink"}`}>
            {n.title}
          </span>
        )}
        <div className="flex items-center justify-between gap-2">
          <p
            className={`min-w-0 flex-1 truncate text-xs ${
              n.is_pinned && !n.title ? "text-honey" : "text-[var(--text-muted)]"
            }`}
          >
            {n.content}
          </p>
          <div className="flex shrink-0 items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <span className="font-medium">{authorOf(n.created_by)?.display_name ?? "가족"}</span>
            <span>· {formatPostTimestamp(n.created_at)}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-1.5">
      {/* 모바일 — 변경 없음 */}
      {layout === "mobile" && (
      <div className="flex flex-col gap-1.5">
        <section id="sticky-notes" className="flex flex-col gap-label-gap">
          <span className="text-base font-semibold text-ink">하고싶은 말</span>
          {stickers.length === 0 && (
            <p className="text-sm text-[var(--text-muted)]">
              전하고 싶은 말을 쪽지로 남겨보세요!
            </p>
          )}
          <div className="scrollbar-hide flex snap-x gap-3 overflow-x-auto pb-1">
            {stickers.map((s) => (
              <StickerCard
                key={s.id}
                notice={s}
                authorName={authorOf(s.created_by)?.display_name ?? "가족"}
                onClick={() => setDetail(s)}
              />
            ))}
            <button
              onClick={() => setAddingSticky(true)}
              aria-label="하고싶은 말 작성"
              className="flex min-h-28 w-16 shrink-0 items-center justify-center border border-dashed border-border-light text-[var(--text-muted)]"
            >
              <IconPlus size={20} />
            </button>
          </div>
        </section>

        <div className="h-px w-full bg-border-light" />

        <section className="flex flex-col gap-label-gap">
          <div className="flex items-center justify-between">
            <span id="board-memos" className="scroll-mt-16 text-base font-semibold text-ink">메모/공지사항</span>
            <button
              onClick={() => setAddingPost(true)}
              aria-label="메모 작성"
              className={`flex h-11 w-11 items-center justify-center ${mirror.muted}`}
            >
              <IconPlus size={18} />
            </button>
          </div>
          <div className="flex flex-col">
            {posts.length === 0 && (
              <p className="text-sm text-[var(--text-muted)]">등록된 글이 없어요</p>
            )}
            <SectionExpand items={posts} pageSize={POSTS_PREVIEW_COUNT} renderItem={renderPost} />
          </div>
        </section>
      </div>
      )}

      {layout !== "mobile" && (
      <div className="flex flex-col gap-5">
        <section id="sticky-notes" className="flex flex-col gap-label-gap">
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold text-ink">하고싶은 말</span>
            <button
              onClick={() => setAddingSticky(true)}
              aria-label="하고싶은 말 작성"
              className={`flex h-11 w-11 items-center justify-center ${mirror.muted}`}
            >
              <IconPlus size={18} />
            </button>
          </div>
          {stickers.length === 0 && (
            <p className="text-sm text-[var(--text-muted)]">
              전하고 싶은 말을 쪽지로 남겨보세요!
            </p>
          )}
          <div className="scrollbar-hide flex snap-x gap-4 overflow-x-auto">
            {stickers.map((s) => (
              <StickerCard
                key={s.id}
                notice={s}
                authorName={authorOf(s.created_by)?.display_name ?? "가족"}
                onClick={() => setDetail(s)}
              />
            ))}
          </div>
        </section>

        <div className="h-px w-full bg-border-light" />

        <section className="flex min-h-0 flex-1 flex-col gap-label-gap">
          <span id="board-memos" className="scroll-mt-16 text-base font-semibold text-ink">메모/공지사항</span>
          {posts.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">등록된 글이 없어요</p>
          ) : (
            <div className="grid min-h-0 flex-1 grid-cols-[3fr_7fr] gap-5">
              <div className="scrollbar-hide flex flex-col overflow-y-auto">
                {posts.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPostId(p.id)}
                    className={`flex items-center gap-1 border-b border-border-light px-2 py-2 text-left text-sm ${
                      p.id === selectedPostId
                        ? "font-semibold text-honey"
                        : "text-ink"
                    }`}
                  >
                    {p.is_pinned && <IconPin size={12} className="shrink-0 text-honey" />}
                    <span className="min-w-0 flex-1 truncate">{p.title || p.content}</span>
                  </button>
                ))}
              </div>
              <div className="min-h-0 overflow-y-auto border-l border-border-light pl-4">
                {selectedPost && (
                  <NoticeDetailContent
                    key={selectedPost.id}
                    notice={selectedPost}
                    onClose={() => setSelectedPostId(null)}
                    currentUserId={currentUserId}
                    membersById={membersById}
                    commentsByNotice={commentsByNotice}
                  />
                )}
              </div>
            </div>
          )}
        </section>
      </div>
      )}

      <NoticeDetailSheet
        notice={detail}
        onClose={() => setDetail(null)}
        workspaceId={workspaceId}
        currentUserId={currentUserId}
        membersById={membersById}
        commentsByNotice={commentsByNotice}
      />

      <AddPostSheet
        open={addingSticky || addingPost}
        onClose={() => {
          setAddingSticky(false);
          setAddingPost(false);
        }}
        workspaceId={workspaceId}
        currentUserId={currentUserId}
        fixedType={addingSticky ? "sticky" : undefined}
        initialType={addingPost ? "memo" : undefined}
      />
    </div>
  );
}

