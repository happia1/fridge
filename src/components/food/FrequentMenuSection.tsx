import Link from "next/link";
import { IconToolsKitchen2 } from "@tabler/icons-react";

export function FrequentMenuSection({
  menus,
  selectedDate,
}: {
  menus: string[] | null;
  selectedDate: string;
}) {
  return (
    <section className="flex min-w-0 shrink-0 flex-col gap-3 border-b border-border-light py-3">
      <h2 className="flex items-center gap-1.5 text-base font-medium text-ink">
        <IconToolsKitchen2 size={14} aria-hidden />
        자주 찾는 메뉴
      </h2>
      {menus?.length ? (
        <ul className="flex flex-wrap gap-2">
          {menus.map((menu) => (
            <li key={menu} className="min-w-0 max-w-full">
              <Link
                href={`/food/add?${new URLSearchParams({ date: selectedDate, menu })}`}
                className="flex min-h-11 items-center break-keep rounded-md border border-border-light px-3 text-sm text-ink [overflow-wrap:anywhere] hover:border-stone focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey"
              >
                {menu}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-stone">{menus ? "아직 기록된 메뉴가 없어요." : "메뉴를 불러오지 못했어요."}</p>
      )}
    </section>
  );
}
