import { SectionLabel } from "@/components/home/SectionLabel";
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
    <section className="flex min-w-0 shrink-0 flex-col gap-label-gap py-3">
      <SectionLabel icon={<IconToolsKitchen2 size={14} aria-hidden />}>자주 찾는 메뉴</SectionLabel>
      {menus?.length ? (
        <ul className="flex snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain p-1">
          {menus.map((menu) => (
            <li key={menu} className="flex w-36 shrink-0 snap-start sm:w-44">
              <Link
                href={`/food/add?${new URLSearchParams({ date: selectedDate, menu })}`}
                className="flex min-h-20 w-full items-end break-keep rounded-lg bg-stone/5 p-4 text-sm font-medium leading-snug text-ink [overflow-wrap:anywhere] hover:bg-stone/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey"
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
