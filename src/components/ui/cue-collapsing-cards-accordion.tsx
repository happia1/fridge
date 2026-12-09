"use client";

// Adapted from Cue Foundations · Collapsing Cards Accordion (cue115).
import { useState } from "react";
import { IconToolsKitchen2 } from "@tabler/icons-react";

export default function CollapsingCards({
  items,
  selected,
  onSelect,
}: {
  items: { title: string; image?: string | null }[];
  selected: string;
  onSelect: (title: string) => void;
}) {
  const [hovered, setHovered] = useState("");
  const active = hovered || selected || items[0]?.title;

  return (
    <div className="flex h-24 gap-1 overflow-x-auto sm:h-32 sm:gap-1.5" onPointerLeave={() => setHovered("")}>
      {items.map(({ title, image }) => (
        <button
          key={title}
          type="button"
          aria-pressed={selected === title}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(title); }}
          onClick={() => onSelect(title)}
          className={`relative isolate flex items-end overflow-hidden rounded-xl border bg-surface p-2 text-left text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey motion-safe:transition-[flex,min-height] motion-safe:duration-500 ${selected === title ? "border-honey" : "border-border-light"} ${active === title ? "min-w-24 flex-[3]" : "min-w-11 flex-1"}`}
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
          ) : (
            <IconToolsKitchen2 size={24} className="absolute right-3 top-3 text-stone" aria-hidden />
          )}
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-black/55" />
          <span className={active === title ? "" : "[writing-mode:vertical-rl]"}>{title}</span>
        </button>
      ))}
    </div>
  );
}
