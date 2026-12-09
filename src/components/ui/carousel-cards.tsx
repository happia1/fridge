"use client";

/**
 * Adapted from Carousel Cards by @dorianbaffier (Kokonut UI), MIT.
 * https://github.com/kokonut-labs/kokonutui
 */

import { Children, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

const BATCH_SIZE = 12;

export default function CarouselCards({ children }: { children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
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

  const moveDrag = (event: PointerEvent<HTMLUListElement>) => {
    if (!drag.current || event.pointerType !== "mouse") return;
    const list = event.currentTarget;
    if (!(event.buttons & 1)) {
      drag.current = null;
      list.style.scrollSnapType = "";
      return;
    }
    const delta = event.clientX - drag.current.x;
    if (!drag.current.moved && Math.abs(delta) < 6) return;
    if (!drag.current.moved) {
      drag.current.moved = true;
      list.setPointerCapture(event.pointerId);
      list.style.scrollSnapType = "none";
    }
    list.scrollLeft = drag.current.left - delta;
  };

  const arrowClass = "grid size-11 place-items-center rounded-full border border-border-light bg-surface text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey";

  return (
    <div className="min-w-0">
      {items.length > 4 && (
        <div className="mb-1 flex justify-end gap-1">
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
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          drag.current = event.pointerType === "mouse" && event.button === 0
            ? { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false }
            : null;
        }}
        onPointerMove={moveDrag}
        onLostPointerCapture={(event) => { event.currentTarget.style.scrollSnapType = ""; }}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) drag.current = null;
        }}
        onClickCapture={(event) => {
          if (event.detail > 0 && drag.current?.moved) {
            event.stopPropagation();
            drag.current = null;
          }
        }}
        className="grid max-w-full select-none touch-auto snap-x grid-flow-col grid-rows-2 auto-cols-[calc((100%-0.5rem)/2)] gap-2 overflow-x-auto overscroll-x-contain pb-1 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-honey sm:auto-cols-[calc((100%-1rem)/3)] lg:auto-cols-[calc((100%-1.5rem)/4)] [&>li:nth-child(odd)]:snap-start"
      >
        {items.slice(0, shown)}
      </ul>
    </div>
  );
}
