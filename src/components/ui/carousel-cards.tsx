"use client";

/**
 * Adapted from Carousel Cards by @dorianbaffier (Kokonut UI), MIT.
 * https://github.com/kokonut-labs/kokonutui
 */

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

const BATCH_SIZE = 12;

export default function CarouselCards({ children }: { children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState(BATCH_SIZE);
  const items = Children.toArray(children);
  const hasMore = shown < items.length;

  useEffect(() => {
    const lastCard = track.current?.lastElementChild;
    if (!lastCard || !hasMore) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setShown((current) => current + BATCH_SIZE);
    }, { root: track.current, rootMargin: "0px 240px 0px 0px" });
    observer.observe(lastCard);
    return () => observer.disconnect();
  }, [hasMore, shown]);

  const scroll = (direction: -1 | 1) => {
    const list = track.current;
    if (!list) return;
    list.scrollBy({
      left: direction * list.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const arrowClass = "grid size-11 place-items-center rounded-full border border-border-light bg-surface text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey";

  return (
    <div className="min-w-0">
      {items.length > 4 && (
        <div className="mb-1 hidden justify-end gap-1 sm:flex">
          <button type="button" className={arrowClass} aria-label="이전 레시피" onClick={() => scroll(-1)}>
            <IconChevronLeft size={17} aria-hidden />
          </button>
          <button type="button" className={arrowClass} aria-label="다음 레시피" onClick={() => scroll(1)}>
            <IconChevronRight size={17} aria-hidden />
          </button>
        </div>
      )}
      <ul
        ref={track}
        aria-label="레시피 카드 목록"
        tabIndex={0}
        className="grid max-w-full snap-x grid-flow-col grid-rows-2 auto-cols-[calc((100%-0.5rem)/2)] gap-2 overflow-x-auto overscroll-x-contain pb-1 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-honey sm:auto-cols-[calc((100%-1rem)/3)] lg:auto-cols-[calc((100%-1.5rem)/4)] [&>li:nth-child(odd)]:snap-start"
      >
        {items.slice(0, shown)}

      </ul>
    </div>
  );
}
