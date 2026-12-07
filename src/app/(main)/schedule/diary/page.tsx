import Link from "next/link";
import { requireWorkspaceContext } from "@/lib/workspace";
import { toDateStr } from "@/lib/date";
import { ScheduleTabs } from "@/components/schedule/ScheduleTabs";
import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { TabPageFrame } from "@/components/ui/TabPageFrame";
import { saveDiary } from "./actions";
import { isDiaryDate } from "./date";

const path = "/schedule/diary";
const control = "min-h-11 rounded-lg border border-border-light bg-surface px-3 text-sm text-ink";
const pageSize = 30;

export default async function DiaryPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { supabase, workspaceId, user } = await requireWorkspaceContext();
  const today = toDateStr(new Date());
  const date = isDiaryDate(params.date) ? params.date : today;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 160) : "";
  const page = typeof params.page === "string" && /^\d{1,5}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1;
  const offset = (page - 1) * pageSize;

  const own = () => supabase.from("diary").select("date,content", { count: "exact" })
    .eq("workspace_id", workspaceId).eq("author_id", user.id);
  let records = own().order("date", { ascending: false }).range(offset, offset + pageSize - 1);
  if (q) records = records.ilike("content", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  const [entry, history] = await Promise.all([own().eq("date", date).maybeSingle(), records]);
  const pages = Math.max(1, Math.ceil((history.count ?? 0) / pageSize));
  const href = (next: number) => `${path}?${new URLSearchParams({ date, q, page: String(next) })}`;

  return (
    <TabPageFrame className="gap-3 px-4 pt-6">
      <div className="shrink-0"><ScheduleTabs anchorDate={date} view="diary" /></div>
      <ScrollRegion className="pb-6">
        <section className="mx-auto w-full max-w-3xl">
          <h1 className="mb-3 text-xl font-medium text-ink">다이어리</h1>
          <form action={path} className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-sm text-stone">
              날짜
              <input type="date" name="date" defaultValue={date} required className={control} />
            </label>
            <button className={control}>열기</button>
            <Link className="inline-flex min-h-11 items-center px-2 text-sm text-stone" href={path}>오늘</Link>
          </form>
          {entry.error ? <p className="mt-3 text-sm text-terra">일기를 불러오지 못했어요.</p> : (
            <form key={date} action={saveDiary} className="mt-3 grid gap-2">
              <input type="hidden" name="date" value={date} />
              <textarea name="content" aria-label="일기 내용" defaultValue={entry.data?.content ?? ""}
                required maxLength={20_000} rows={8} placeholder="오늘을 기록해 보세요"
                className={`${control} w-full resize-y py-3 leading-relaxed`} />
              <div className="flex items-center justify-between gap-2">
                <p role="status" className="text-sm text-sage">{params.saved === "1" ? "저장했어요." : ""}</p>
                <button className={control}>일기 저장</button>
              </div>
            </form>
          )}
          <h2 className="mb-2 mt-6 font-medium text-ink">지난 기록</h2>
          <form action={path} className="flex gap-2">
            <input type="hidden" name="date" value={date} />
            <input type="search" name="q" aria-label="일기 검색" placeholder="일기 내용 검색"
              defaultValue={q} maxLength={160} className={`${control} min-w-0 flex-1`} />
            <button className={control}>검색</button>
          </form>
          {history.error ? <p className="py-3 text-sm text-terra">기록을 불러오지 못했어요.</p> : (
            <>
              {!history.data?.length && <p className="py-3 text-sm text-stone">{q ? "검색 결과가 없어요." : "아직 저장한 일기가 없어요."}</p>}
              <ul className="mt-2 divide-y divide-border-light">
                {history.data?.map((item) => (
                  <li key={item.date}>
                    <Link href={`${path}?${new URLSearchParams({ date: item.date!, q })}`} className="block py-3">
                      <time className="text-sm tabular-nums text-stone">{item.date}</time>
                      <p className="line-clamp-2 whitespace-pre-wrap break-words text-sm text-ink">{item.content}</p>
                    </Link>
                  </li>
                ))}
              </ul>
              {pages > 1 && <nav aria-label="다이어리 페이지" className="mt-3 flex justify-between gap-3 text-sm text-ink">
                <span>{page > 1 && <Link href={href(page - 1)}>이전</Link>}</span>
                <span>{page} / {pages}</span>
                <span>{page < pages && <Link href={href(page + 1)}>다음</Link>}</span>
              </nav>}
            </>
          )}
        </section>
      </ScrollRegion>
    </TabPageFrame>
  );
}
