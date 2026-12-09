"use client";

import { useState } from "react";
import { IconSparkles, IconDice5, IconTrophy, IconLadder, IconUsers } from "@tabler/icons-react";
import { SectionLabel } from "@/components/home/SectionLabel";
import { MealDecisionSheet, type Mode as DecisionMode } from "@/components/food/MealDecisionSheet";
import { buildCandidatePool } from "@/lib/mealUtils";
import type { MealVote } from "@/types";

export const DECISION_MODES: { mode: DecisionMode; label: string; icon: typeof IconDice5 }[] = [
  { mode: "roulette", label: "룰렛 돌리기", icon: IconDice5 },
  { mode: "worldcup", label: "이상형 월드컵", icon: IconTrophy },
  { mode: "ladder", label: "사다리", icon: IconLadder },
  { mode: "vote", label: "가족 투표", icon: IconUsers },
];

export function SuggestionSection({
  workspaceId,
  selectedDate,
  frequentMenus,
  activeVote,
}: {
  workspaceId: string;
  selectedDate: string;
  frequentMenus: string[];
  activeVote: MealVote | null;
}) {
  const [decisionOpen, setDecisionOpen] = useState(false);
  const [decisionMode, setDecisionMode] = useState<DecisionMode>("roulette");
  const openDecision = (mode: DecisionMode) => {
    setDecisionMode(mode);
    setDecisionOpen(true);
  };

  return (
    <section className="flex shrink-0 flex-col gap-label-gap border-b border-border-light py-3">
      <SectionLabel icon={<IconSparkles size={14} />}>오늘의 제안</SectionLabel>

      <div className="flex flex-wrap gap-2">
        {DECISION_MODES.map(({ mode, label, icon: Icon }) => (
          <button
            key={mode}
            type="button"
            onClick={() => openDecision(mode)}
            className="flex min-h-11 items-center gap-1.5 rounded-md border border-border-light px-3 text-sm font-medium text-ink"
          >
            <Icon size={14} className="text-honey" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      <MealDecisionSheet
        open={decisionOpen}
        onClose={() => setDecisionOpen(false)}
        workspaceId={workspaceId}
        selectedDate={selectedDate}
        candidatePool={buildCandidatePool(frequentMenus)}
        activeVote={activeVote}
        initialMode={decisionMode}
      />
    </section>
  );
}
