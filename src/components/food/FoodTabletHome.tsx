"use client";

import { useState } from "react";
import Link from "next/link";
import { IconFridge, IconShoppingCart } from "@tabler/icons-react";
import { mirror } from "@/lib/homeTheme";
import { useToast } from "@/components/ui/Toast";
import { WeekCalendar } from "@/components/food/WeekCalendar";
import { MealEmptyState } from "@/components/food/MealEmptyState";
import { MealListSection, type MealRow } from "@/components/food/MealListSection";
import { MealNutritionSummary } from "@/components/food/MealNutritionSummary";
import { SuggestionSection } from "@/components/food/SuggestionSection";
import { FRIDGE_CATEGORIES } from "@/components/food/FridgeStockSheet";
import { ShoppingTabbedPanel } from "@/components/shopping/ShoppingTabbedPanel";
import { addFridgeItem, deleteFridgeItem } from "@/app/(main)/food/actions";
import type { FridgeCategory, FridgeItem, MealVote } from "@/types";
import type { WorkspaceMemberInfo } from "@/lib/members";

const ZONE_ICON: Record<FridgeCategory, string> = { frozen: "❄️", cold: "🧊", room: "🧺" };

function FridgeCompartment({
  zone,
  label,
  items,
  onDelete,
  onAdd,
}: {
  zone: FridgeCategory;
  label: string;
  items: FridgeItem[];
  onDelete: (id: string) => void;
  onAdd: (name: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const submit = () => {
    const value = draft.trim();
    setDraft("");
    setAdding(false);
    if (value) onAdd(value);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3">
      <p className={`shrink-0 text-[12px] ${mirror.muted}`}>
        {ZONE_ICON[zone]} {label} · {items.length}
      </p>
    <div className="min-h-0 flex-1 overflow-y-auto">
      {items.map((item) => (
        <div
          key={item.id}
          className={`flex items-center gap-1.5 border-t py-1 ${mirror.hairline}`}
        >
          <span className={`min-w-0 flex-1 truncate text-[15px] ${mirror.primary}`}>{item.name}</span>
          <button
            onClick={() => onDelete(item.id)}
            aria-label={`${item.name} 삭제`}
            className={`shrink-0 px-0.5 text-[12px] ${mirror.muted}`}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
    {adding ? (
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        onBlur={submit}
        placeholder="재료명"
        className={`mt-1.5 shrink-0 border-b bg-transparent text-[13px] outline-none ${mirror.hairline} ${mirror.primary}`}
      />
    ) : (
      <button
        onClick={() => setAdding(true)}
        className={`mt-1.5 shrink-0 self-start text-[13px] ${mirror.muted}`}
      >
        + 추가
      </button>
    )}
    </div>
  );
}

/** 태블릿 가로 식탁 화면. 재고와 장보기는 오른쪽 탭에서 관리한다. */
export function FoodTabletHome({
  workspaceId,
  selectedDate,
  weekDates,
  datesWithMeals,
  dayMeals,
  members,
  currentUserId,
  nutritionEnabled,
  frequentMenus,
  trackingDays,
  blockingVote,
  fridgeItems,
  openShopping = false,
}: {
  workspaceId: string;
  selectedDate: string;
  weekDates: string[];
  datesWithMeals: Set<string>;
  dayMeals: MealRow[];
  members: WorkspaceMemberInfo[];
  currentUserId: string;
  nutritionEnabled: boolean;
  frequentMenus: string[];
  trackingDays: number;
  blockingVote: MealVote | null;
  fridgeItems: FridgeItem[];
  openShopping?: boolean;
}) {
  const { showToast } = useToast();
  const [items, setItems] = useState(fridgeItems);
  const [expanded, setExpanded] = useState<"fridge" | "cart">(openShopping ? "cart" : "fridge");

  const fridgeOpen = expanded === "fridge";

  const handleAddFridgeItem = (zone: FridgeCategory, name: string) => {
    const tempId = `temp-${Date.now()}`;
    setItems((prev) => [
      { id: tempId, workspace_id: workspaceId, name, category: zone, added_by: null, created_at: new Date().toISOString() },
      ...prev,
    ]);
    addFridgeItem(workspaceId, name, zone).catch(() => {
      setItems((prev) => prev.filter((i) => i.id !== tempId));
      showToast("재료 추가에 실패했어요.");
    });
  };

  const handleDeleteFridgeItem = (id: string) => {
    const removed = items.find((i) => i.id === id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    deleteFridgeItem(id).catch(() => {
      if (removed) setItems((prev) => [removed, ...prev]);
      showToast("삭제에 실패했어요.");
    });
  };

  const byZone = (zone: FridgeCategory) => items.filter((i) => i.category === zone);

  const fridgeCompartments = () => (
    <div className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border ${mirror.hairline}`}>
      <div className="flex min-h-0 flex-[1.4]">
        <FridgeCompartment
          zone="frozen"
          label={FRIDGE_CATEGORIES.find((c) => c.value === "frozen")!.label}
          items={byZone("frozen")}
          onDelete={handleDeleteFridgeItem}
          onAdd={(name) => handleAddFridgeItem("frozen", name)}
        />
        <div className={`w-px shrink-0 ${mirror.hairlineBg}`} />
        <FridgeCompartment
          zone="cold"
          label={FRIDGE_CATEGORIES.find((c) => c.value === "cold")!.label}
          items={byZone("cold")}
          onDelete={handleDeleteFridgeItem}
          onAdd={(name) => handleAddFridgeItem("cold", name)}
        />
      </div>
      <div className={`min-h-0 flex-1 border-t ${mirror.hairline}`}>
        <FridgeCompartment
          zone="room"
          label={FRIDGE_CATEGORIES.find((c) => c.value === "room")!.label}
          items={byZone("room")}
          onDelete={handleDeleteFridgeItem}
          onAdd={(name) => handleAddFridgeItem("room", name)}
        />
      </div>
    </div>
  );

  return (
      <div className="flex h-full gap-4 lg:gap-6">
        <div className="flex w-[42%] flex-col gap-4 overflow-y-auto">
          <WeekCalendar weekDates={weekDates} selectedDate={selectedDate} datesWithMeals={datesWithMeals} />

          {dayMeals.length === 0 ? (
            <MealEmptyState
              workspaceId={workspaceId}
              selectedDate={selectedDate}
              frequentMenus={frequentMenus}
              activeVote={blockingVote}
            />
          ) : (
            <>
              <MealListSection
                meals={dayMeals}
                members={members}
                currentUserId={currentUserId}
                nutritionEnabled={nutritionEnabled}
              />
              <div className="flex items-center gap-2 border-t border-border-light pt-2.5">
                {nutritionEnabled && <MealNutritionSummary meals={dayMeals} />}
                <Link
                  href={`/food/add?date=${selectedDate}`}
                  className="ml-auto shrink-0 text-[13px] font-medium text-honey"
                >
                  + 끼니 추가
                </Link>
              </div>
            </>
          )}

          <SuggestionSection
            workspaceId={workspaceId}
            selectedDate={selectedDate}
            frequentMenus={frequentMenus}
            trackingDays={trackingDays}
            activeVote={blockingVote}
          />
        </div>

        <div className={`w-px shrink-0 ${mirror.hairlineBg}`} />

        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="grid shrink-0 grid-cols-2 divide-x divide-border-light border-y border-border-light">
            <button
              onClick={() => setExpanded("fridge")}
              aria-pressed={fridgeOpen}
              className={`flex min-h-11 items-center gap-2 px-3 text-sm font-medium ${
                fridgeOpen ? "bg-honey/15 text-honey" : mirror.muted
              }`}
            >
              <IconFridge size={14} />
              집에 뭐 있지
            </button>
            <button
              onClick={() => setExpanded("cart")}
              aria-pressed={!fridgeOpen}
              className={`flex min-h-11 items-center gap-2 px-3 text-sm font-medium ${
                !fridgeOpen ? "bg-honey/15 text-honey" : mirror.muted
              }`}
            >
              <IconShoppingCart size={14} />
              뭐 사야하지
            </button>
          </div>

          {fridgeOpen ? (
            fridgeCompartments()
          ) : (
            <div className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border p-3 ${mirror.hairline}`}>
              <ShoppingTabbedPanel workspaceId={workspaceId} />
            </div>
          )}
        </div>
      </div>
  );
}
