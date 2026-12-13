"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShoppingListPanel } from "@/components/shopping/ShoppingListPanel";
import { GroceryHistoryTab } from "@/components/shopping/GroceryHistoryTab";

export function ShoppingTabbedPanel({ workspaceId, tab: pageTab }: { workspaceId: string; tab?: "list" | "history" }) {
  const router = useRouter();
  const [localTab, setTab] = useState<"list" | "history">("list");

  const tab = pageTab ?? localTab;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex shrink-0 gap-4 border-b border-border-light">
        {(["list", "history"] as const).map((t) => (
          <button
            key={t}
            onClick={() => pageTab ? router.push(t === "history" ? "/shopping?view=history" : "/shopping") : setTab(t)}
            className={`min-h-11 border-b-2 text-sm font-medium ${
              tab === t ? "border-honey text-ink" : "border-transparent text-[var(--text-muted)]"
            }`}
          >
            {t === "list" ? "장볼 것" : "기록"}
          </button>
        ))}
      </div>

      <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto">
        {tab === "list" ? (
          <ShoppingListPanel workspaceId={workspaceId} />
        ) : (
          <GroceryHistoryTab workspaceId={workspaceId} />
        )}
      </div>
    </div>
  );
}
