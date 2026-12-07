import Link from "next/link";
import { IconCheck, IconSearch } from "@tabler/icons-react";
import { requireWorkspaceContext } from "@/lib/workspace";
import { toDateStr } from "@/lib/date";
import { ScheduleTabs } from "@/components/schedule/ScheduleTabs";
import { TabPageFrame } from "@/components/ui/TabPageFrame";
import { ScrollRegion } from "@/components/ui/ScrollRegion";

const path = "/schedule/tasks";
const pageSize = 50;
const control = "min-h-11 rounded-lg border border-border-light bg-surface px-3 text-sm text-ink";

export default async function TaskHistoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase, workspaceId } = await requireWorkspaceContext();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 160) : "";
  const status = params.status === "done" || params.status === "open" ? params.status : "";
  const year = typeof params.year === "string" && (/^\d{4}$/.test(params.year) || params.year === "none") ? params.year : "";
  const page = typeof params.page === "string" && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1;
  const start = (page - 1) * pageSize;
  const todos = () => supabase.from("todo").select("due_date").eq("workspace_id", workspaceId).not("due_date", "is", null);

  let query = supabase.from("todo")
    .select("id,title,description,due_date,is_done", { count: "exact" })
    .eq("workspace_id", workspaceId)
    .order("due_date", { ascending: false, nullsFirst: false })
    .order("id")
    .range(start, start + pageSize - 1);

  if (status) query = query.eq("is_done", status === "done");
  if (year === "none") query = query.is("due_date", null);
  else if (year && Number(year) >= 1 && Number(year) <= 9999) {
    query = query.gte("due_date", `${year}-01-01`).lte("due_date", `${year}-12-31`);
  }

  if (q) {
    const like = q.replace(/[\\%_]/g, "\\$&");
    const quoted = JSON.stringify(`%${like}%`);
    query = query.or(`title.ilike.${quoted},description.ilike.${quoted}`);
  }

  const [{ data, count, error }, earliest, latest] = await Promise.all([
    query,
    todos().order("due_date").limit(1).maybeSingle(),
    todos().order("due_date", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const firstYear = Number(earliest.data?.due_date?.slice(0, 4));
  const lastYear = Number(latest.data?.due_date?.slice(0, 4));
  const years = Array.from({ length: firstYear && lastYear ? lastYear - firstYear + 1 : 0 }, (_, i) => lastYear - i);
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  function pageHref(number: number) {
    const filters = new URLSearchParams();
    if (q) filters.set("q", q);
    if (status) filters.set("status", status);
    if (year) filters.set("year", year);
    filters.set("page", String(number));
    return `${path}?${filters}`;
  }

  return (
    <TabPageFrame className="gap-3 px-4 pt-6">
      <div className="shrink-0">
        <ScheduleTabs anchorDate={toDateStr(new Date())} view="tasks" />
      </div>
      <ScrollRegion className="pb-6">
        <section className="mx-auto w-full max-w-3xl">
          <h1 className="mb-3 text-xl font-medium text-ink">할 일 기록</h1>
          <form key={JSON.stringify([q, year, status])} action={path} className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
            <input type="search" name="q" defaultValue={q} maxLength={160} aria-label="할 일 검색"
              placeholder="제목이나 메모 검색" className={`${control} col-span-2 min-w-0 sm:col-span-1`} />
            <select name="year" defaultValue={year} aria-label="연도" className={control}>
              <option value="">전체 연도</option>
              {years.map((y) => <option key={y} value={y}>{y}년</option>)}
              <option value="none">날짜 없음</option>
            </select>
            <select name="status" defaultValue={status} aria-label="완료 상태" className={control}>
              <option value="">전체 상태</option>
              <option value="done">완료</option>
              <option value="open">미완료</option>
            </select>
            <button className={`${control} col-span-2 flex items-center justify-center gap-2 sm:col-span-1`}>
              <IconSearch size={16} aria-hidden="true" /> 검색
            </button>
          </form>
          <div className="mt-4 flex items-center justify-between border-b border-border-light pb-2 text-sm text-stone">
            <p role="status">{error ? "할 일 기록을 불러오지 못했어요." : `${total.toLocaleString("ko-KR")}개`}</p>
            {(q || year || status) && <Link href={path} className="text-ink">필터 초기화</Link>}
          </div>
          {!error && !data?.length && <p className="py-6 text-sm text-stone">이 페이지에 표시할 할 일이 없어요.</p>}
          <ul className="divide-y divide-border-light">
            {data?.map((task) => (
              <li key={task.id} className="grid grid-cols-[auto_1fr_auto] items-start gap-3 py-3 text-sm">
                <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-border-light text-sage"
                  role="img" aria-label={task.is_done ? "완료" : "미완료"}>
                  {task.is_done && <IconCheck size={14} aria-hidden="true" />}
                </span>
                <div className="min-w-0 break-words">
                  <p className="text-ink">{task.title}</p>
                  {task.description && <p className="mt-1 whitespace-pre-wrap text-stone">{task.description}</p>}
                </div>
                {task.due_date ? (
                  <Link href={`/schedule?view=week&date=${task.due_date}`} className="tabular-nums text-stone underline-offset-4 hover:underline">
                    {task.due_date}
                  </Link>
                ) : <span className="text-stone">날짜 없음</span>}
              </li>
            ))}
          </ul>
          {!error && pages > 1 && (
            <nav aria-label="할 일 페이지" className="mt-3 flex items-center justify-between gap-3 text-sm">
              <div>{page > 1 && <Link href={pageHref(page - 1)} className={`${control} inline-flex items-center`}>이전</Link>}</div>
              <span className="tabular-nums text-stone">{page} / {pages}</span>
              <div>{page < pages && <Link href={pageHref(page + 1)} className={`${control} inline-flex items-center`}>다음</Link>}</div>
            </nav>
          )}
        </section>
      </ScrollRegion>
    </TabPageFrame>
  );
}
