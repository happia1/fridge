"use client";

/**
 * Adapted from Carousel Cards by @dorianbaffier (Kokonut UI), MIT.
 * https://github.com/kokonut-labs/kokonutui
 */

import { useRef, type ReactNode } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

export default function CarouselCards({ children, count }: { children: ReactNode; count: number }) {
  const track = useRef<HTMLUListElement>(null);

  const scroll = (direction: -1 | 1) => {
    const list = track.current;
    const first = list?.children[0];
    const second = list?.children[1];
    if (!list || !first || !second) return;

    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    list.scrollBy({
      left: direction * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const arrowClass = "grid size-11 place-items-center rounded-full border border-border-light bg-surface text-ink hover:border-stone focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey";

  return (
    <div className="min-w-0">
      {count > 1 && (
        <div className="mb-2 flex justify-end gap-2">
          <button type="button" className={arrowClass} aria-label="이전 레시피" onClick={() => scroll(-1)}>
            <IconChevronLeft size={18} aria-hidden />
          </button>
          <button type="button" className={arrowClass} aria-label="다음 레시피" onClick={() => scroll(1)}>
            <IconChevronRight size={18} aria-hidden />
          </button>
        </div>
      )}

      <ul
        ref={track}
        aria-label="레시피 카드 목록"
        className="flex max-w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 [&>li]:w-[min(76%,240px)] [&>li]:flex-none [&>li]:snap-start md:[&>li]:w-[260px]"
      >
        {children}
      </ul>
    </div>
  );
}
