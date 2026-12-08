"use client";

import { useState } from "react";
import { IconShoppingCart } from "@tabler/icons-react";
import { toggleShoppingPurchased } from "@/app/(main)/home/actions";
import { mirror } from "@/lib/homeTheme";
import { SectionLabel } from "@/components/home/SectionLabel";
import { useShoppingSheet } from "@/components/shopping/ShoppingSheetContext";
import { useToast } from "@/components/ui/Toast";
import type { ShoppingItem } from "@/types";

export function HomeShoppingSection({ shoppingItems }: { shoppingItems: ShoppingItem[] }) {
  const { open: openShoppingSheet } = useShoppingSheet();
  const { showToast } = useToast();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const active = shoppingItems.filter((item) => !item.is_purchased && !item.expense_id);
  const preview = active.slice(0, 5);

  const checkItem = async (id: string) => {
    if (pendingId) return;
    setPendingId(id);
    try {
      await toggleShoppingPurchased(id, true);
    } catch {
      showToast("장바구니를 업데이트하지 못했어요.");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <section className="flex min-w-0 flex-col gap-1.5">
      <SectionLabel icon={<IconShoppingCart size={14} />} onAdd={openShoppingSheet} addLabel="장바구니 열기">
        장바구니
      </SectionLabel>
      {preview.length ? (
        <ul>
          {preview.map((item) => (
            <li key={item.id}>
              <label className={`flex min-h-9 cursor-pointer items-center gap-2.5 text-sm leading-snug tracking-[-0.01em] ${mirror.primary}`}>
                <input type="checkbox" checked={pendingId === item.id} disabled={pendingId !== null}
                  onChange={() => void checkItem(item.id)}
                  className="size-4 shrink-0 accent-sage" />
                <span className="min-w-0 break-words">{item.name}</span>
              </label>
            </li>
          ))}
        </ul>
      ) : <p className={`text-sm ${mirror.secondary}`}>장바구니가 비어 있어요.</p>}
      {active.length > preview.length && (
        <button type="button" onClick={openShoppingSheet} className={`min-h-9 self-center text-xs ${mirror.secondary}`}>
          외 {active.length - preview.length}개 보기
        </button>
      )}
    </section>
  );
}
