"use client";

import { useEffect, useRef, useState } from "react";
import { getKeywordColor } from "@/lib/scheduleKeywords";
import { getHoliday } from "@/lib/holidays";
import type { Todo } from "@/types";
import type { ExpandedSchedule } from "@/lib/recurrence";

export const WEEKDAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"];

const WEEK_GAP = 4;
const CELL_HEADER = 24;
const CELL_PADDING = 4;
const ITEM_HEIGHT = 16;
const AFTER_BAND_GAP = 6;
const COMPACT_LANE_HEIGHT = 4;

export type BandEntry = {
  color: string;
  lane: number;
  isStart: boolean;
  isEnd: boolean;
  title: string;
  labelCells: number;
};

export function dowOf(dateStr: string) {
  return new Date(`${dateStr}T00:00:00.000Z`).getUTCDay();
}

export function weekendColorClass(dateStr: string, holiday: string | null) {
  if (holiday || dowOf(dateStr) === 0) return "text-terra";
  if (dowOf(dateStr) === 6) return "text-ocean";
  return null;
}

function eventPriority(event: ExpandedSchedule) {
  return event.is_important ? 0 : event.is_all_day ? 1 : 2;
}

export function MonthCalendarGrid({
  cells,
  weekRows,
  todayStr,
  highlightedDate,
  dotsByDate,
  todosByDate,
  bandsByDate,
  compressed = false,
  onSelectDate,
  onContainerClick,
  className = "",
}: {
  cells: (string | null)[];
  weekRows: number;
  todayStr: string;
  highlightedDate: string | null;
  dotsByDate: Record<string, ExpandedSchedule[]>;
  todosByDate: Record<string, Todo[]>;
  bandsByDate: Record<string, BandEntry[]>;
  compressed?: boolean;
  onSelectDate: (date: string) => void;
  onContainerClick?: () => void;
  className?: string;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const element = grid.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const rowHeight = (height - (weekRows - 1) * WEEK_GAP) / weekRows;
  const space = Math.max(0, rowHeight - CELL_HEADER - CELL_PADDING);
  const laneHeight = compressed ? COMPACT_LANE_HEIGHT : ITEM_HEIGHT;
  const hasItems = Object.values(dotsByDate).some((items) => items.length) ||
    Object.values(todosByDate).some((items) => items.length);
  const lanes = Math.floor(space / laneHeight);
  // Keep the same visible lane cap across all weeks, even when an individual day is crowded.
  const visibleLanes = Math.max(0, lanes - (!compressed && hasItems && lanes > 1 ? 1 : 0));

  return (
    <div className={`flex h-full flex-col ${className}`}>
      <div className="grid shrink-0 grid-cols-7 pb-1 text-center">
        {WEEKDAY_LABELS.map((day, i) => (
          <span key={day} className={`text-[13px] ${i === 6 ? "text-terra" : i === 5 ? "text-ocean" : "text-stone"}`}>
            {day}
          </span>
        ))}
      </div>
      <div ref={grid} className="grid min-h-0 flex-1 grid-cols-7" onClick={onContainerClick}
        style={{ rowGap: WEEK_GAP, gridTemplateRows: `repeat(${weekRows}, minmax(0, 1fr))` }}>
        {cells.map((date, i) => {
          if (!date) return <div key={`empty-${i}`} />;
          const bands = bandsByDate[date] ?? [];
          const events = [...(dotsByDate[date] ?? [])].sort((a, b) =>
            eventPriority(a) - eventPriority(b) || (a.time_start ?? "").localeCompare(b.time_start ?? "")
          );
          const todos = todosByDate[date] ?? [];
          const dayLaneCount = Math.min(visibleLanes, Math.max(0, ...bands.map((band) => band.lane + 1)));
          const bandGap = !compressed && dayLaneCount > 0 && events.length + todos.length > 0
            ? AFTER_BAND_GAP : 0;
          const capacity = compressed ? 0 : Math.max(0, Math.floor((space - dayLaneCount * laneHeight - bandGap) / ITEM_HEIGHT));
          const eventPreview = events.slice(0, capacity);
          const todoPreview = todos.slice(0, Math.max(0, capacity - eventPreview.length));
          const hidden = bands.filter((band) => band.lane >= visibleLanes).length
            + events.length - eventPreview.length + todos.length - todoPreview.length;
          const selected = date === highlightedDate;
          const today = date === todayStr;
          const weekend = weekendColorClass(date, getHoliday(date));

          return (
            <button key={date} type="button" data-date={date} aria-pressed={selected}
              onClick={(event) => { event.stopPropagation(); onSelectDate(date); }}
              className="flex min-h-0 min-w-0 flex-col text-left">
              <span className="flex w-full min-w-0 shrink-0 items-center justify-between gap-0.5 px-0.5"
                style={{ height: CELL_HEADER }}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm ${
                  today ? "bg-honey/15 font-medium text-honey" : selected ? "font-medium text-honey ring-1 ring-honey/40" :
                    weekend ?? "text-ink"
                }`}>
                  {Number(date.slice(-2))}
                </span>
                {hidden > 0 && (
                  <span data-hidden-count={hidden} className="shrink-0 text-[10px] tabular-nums text-stone"
                    title={`숨겨진 일정 및 할 일 ${hidden}개`} aria-label={`숨겨진 일정 및 할 일 ${hidden}개`}>
                    +{hidden}
                  </span>
                )}
              </span>

              {dayLaneCount > 0 && (
                <span className="relative w-full shrink-0" style={{ height: dayLaneCount * laneHeight, marginBottom: capacity > 0 ? bandGap : 0 }}>
                  {bands.filter((band) => band.lane < visibleLanes).map((band) => (
                    <span key={band.lane} data-period-lane={band.lane} title={band.title}
                      className="absolute inset-x-0 block"
                      style={{ top: band.lane * laneHeight, height: laneHeight, color: band.color }}>
                      <span aria-hidden="true"
                        className={`absolute inset-x-0 top-px h-[2px] bg-current ${band.isStart ? "rounded-l-full" : ""} ${band.isEnd ? "rounded-r-full" : ""}`} />
                      {!compressed && band.labelCells > 0 && (
                        <span className="pointer-events-none absolute left-0 top-[3px] block truncate px-1 text-[10px] leading-3"
                          style={{ width: `${band.labelCells * 100}%` }}>
                          {band.title}
                        </span>
                      )}
                    </span>
                  ))}
                </span>
              )}

              {eventPreview.map((event) => (
                <span key={event.id} data-event-preview className="flex w-full min-w-0 shrink-0 items-center gap-1 px-1 text-[10px]"
                  title={event.title} style={{ height: ITEM_HEIGHT }}>
                  <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: getKeywordColor(event.keyword_main) }} />
                  <span className={`truncate ${event.is_important ? "font-semibold text-ink" : "text-stone"}`}>
                    {event.title}{event.is_grocery && event.amount ? ` · ${event.amount.toLocaleString()}` : ""}
                  </span>
                </span>
              ))}
              {todoPreview.map((todo) => (
                <span key={todo.id} data-todo-done={todo.is_done}
                  title={`${todo.is_done ? "완료" : "미완료"} · ${todo.title}`}
                  className="block w-full min-w-0 shrink-0 px-0.5 pb-[2px]" style={{ height: ITEM_HEIGHT }}>
                  <span className={`flex h-full min-w-0 items-center gap-1 rounded-[3px] bg-surface px-0.5 text-[10px] ${todo.is_done ? "text-stone" : "font-semibold text-ink"}`}>
                    <span aria-hidden="true" className={`h-1 w-1 shrink-0 rounded-full ${todo.is_done ? "bg-stone" : "bg-sage"}`} />
                    <span className="sr-only">{todo.is_done ? "완료: " : "미완료: "}</span>
                    <span className={`min-w-0 truncate ${todo.is_done ? "line-through" : ""}`}>{todo.title}</span>
                  </span>
                </span>
              ))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
