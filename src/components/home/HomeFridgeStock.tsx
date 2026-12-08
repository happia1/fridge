"use client";

import { useState, type FormEvent } from "react";
import { IconFridge, IconPlus } from "@tabler/icons-react";
import { addFridgeItem } from "@/app/(main)/food/actions";
import { FRIDGE_CATEGORIES } from "@/components/food/FridgeStockSheet";
import { Input } from "@/components/ui/Input";
import { SectionLabel } from "@/components/home/SectionLabel";
import { mirror } from "@/lib/homeTheme";
import type { FridgeCategory, FridgeItem } from "@/types";

export function HomeFridgeStock({ items, workspaceId }: { items: FridgeItem[]; workspaceId: string }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<FridgeCategory>("cold");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || pending) return;
    setPending(true);
    setMessage("");
    try {
      await addFridgeItem(workspaceId, trimmed, category);
      setName("");
      setMessage(`${trimmed} 추가 완료`);
    } catch {
      setMessage("재료를 추가하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <SectionLabel icon={<IconFridge size={16} />}>집에 뭐 있지</SectionLabel>
      <form onSubmit={submit} className="flex min-w-0 flex-wrap items-center gap-2">
        <Input aria-label="냉장고 재료 이름" placeholder="예: 달걀, 두부" value={name}
          maxLength={100} disabled={pending} onChange={(event) => setName(event.target.value)}
          className="min-h-11 min-w-24 flex-1 rounded-xl px-3 text-sm" />
        <select aria-label="보관 위치" value={category} disabled={pending}
          onChange={(event) => setCategory(event.target.value as FridgeCategory)}
          className="min-h-11 rounded-xl border border-input-border bg-input px-2 text-sm text-input-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey">
          {FRIDGE_CATEGORIES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button type="submit" disabled={pending || !name.trim()}
          className="flex min-h-11 items-center gap-1 rounded-full bg-honey px-3 text-sm font-semibold text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey disabled:opacity-50">
          <IconPlus size={16} aria-hidden /> 추가
        </button>
      </form>
      {message && <p role="status" className={`text-sm ${mirror.secondary}`}>{message}</p>}
      <div className="grid gap-3 min-[880px]:grid-cols-3">
        {FRIDGE_CATEGORIES.map(({ value, label }) => {
          const group = items.filter((item) => item.category === value);
          return (
            <div key={value} className={`min-w-0 border-t pt-2 ${mirror.hairline}`}>
              <h3 className={`text-sm font-medium ${mirror.secondary}`}>{label}</h3>
              {group.length ? (
                <ul className={`mt-1 space-y-1 text-sm ${mirror.primary}`}>
                  {group.map((item) => <li key={item.id} className="break-words">{item.name}</li>)}
                </ul>
              ) : <p className={`mt-1 text-sm ${mirror.muted}`}>비어 있어요</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
