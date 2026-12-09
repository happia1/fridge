"use client";

import { useState, useTransition } from "react";
import { IconCheck } from "@tabler/icons-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Input } from "@/components/ui/Input";
import { useShoppingSheet } from "@/components/shopping/ShoppingSheetContext";
import { addFridgeItem, deleteFridgeItem } from "@/app/(main)/food/actions";
import type { FridgeCategory, FridgeItem } from "@/types";

export const FRIDGE_CATEGORIES: { value: FridgeCategory; label: string }[] = [
  { value: "cold", label: "냉장" },
  { value: "frozen", label: "냉동" },
  { value: "room", label: "상온" },
];

type StockProps = {
  workspaceId: string;
  items: FridgeItem[];
  selectedNames?: string[];
  onToggleItem?: (name: string) => void;
};

export function FridgeStockSheet({ open, onClose, ...props }: StockProps & {
  open: boolean;
  onClose: () => void;
}) {
  const { open: openShoppingSheet } = useShoppingSheet();
  return (
    <BottomSheet open={open} onClose={onClose}>
      <FridgeStockPanel {...props} onOpenShopping={() => {
        onClose();
        openShoppingSheet();
      }} />
    </BottomSheet>
  );
}

export function FridgeStockPanel({ workspaceId, items, selectedNames, onToggleItem, onOpenShopping }: StockProps & {
  onOpenShopping?: () => void;
}) {
  const [category, setCategory] = useState<FridgeCategory>("cold");
  const [draft, setDraft] = useState("");
  const [isPending, startTransition] = useTransition();
  const selectable = Boolean(onToggleItem);
  const filtered = items.filter((i) => i.category === category);

  const handleAdd = () => {
    const value = draft.trim();
    if (!value) return;
    setDraft("");
    startTransition(() => addFridgeItem(workspaceId, value, category));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4 border-b border-border-light">
        {FRIDGE_CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={`min-h-11 border-b-2 px-1 text-sm font-medium ${
              category === c.value ? "border-honey text-honey" : "border-transparent text-stone"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="재료 이름"
          className="h-11 flex-1 rounded-xl px-3 text-[14px]"
        />
        <button
          onClick={handleAdd}
          disabled={isPending}
          className="rounded-xl bg-ink px-4 text-sm font-medium text-cream"
        >
          추가
        </button>
      </div>

      <div className="divide-y divide-border-light">
        {filtered.length === 0 && (
          <p className="text-sm text-stone">등록된 재료가 없어요</p>
        )}
        {filtered.map((item) => {
          const isSelected = selectable && selectedNames?.includes(item.name);
          return (
            <div
              key={item.id}
              onClick={selectable ? () => onToggleItem!(item.name) : undefined}
              className={`flex min-h-11 items-center justify-between ${selectable ? "cursor-pointer" : ""}`}
            >
              <span className="flex items-center gap-2 text-[14px] text-ink">
                {selectable && (
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      isSelected ? "border-honey bg-honey" : "border-border-light"
                    }`}
                  >
                    {isSelected && <IconCheck size={10} className="text-white" stroke={3} />}
                  </span>
                )}
                {item.name}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  startTransition(() => deleteFridgeItem(item.id));
                }}
                className="text-[14px] text-stone"
              >
                삭제
              </button>
            </div>
          );
        })}
      </div>

      {onOpenShopping && (
        <button type="button" onClick={onOpenShopping} className="self-start text-sm font-medium text-honey">
          부족한 건 장볼 것에 적으러 가기
        </button>
      )}
    </div>
  );
}
