"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { IconCheck, IconDice5, IconTrophy, IconLadder, IconUsers, IconX } from "@tabler/icons-react";
import { Input, Textarea } from "@/components/ui/Input";
import { RouletteBoard } from "@/components/ui/RouletteBoard";
import { LadderGame } from "@/components/ui/LadderGame";
import { createMeal, createMealVote, getSavedRecipes } from "@/app/(main)/food/actions";
import { currentMealTag } from "@/lib/mealUtils";
import type { NormalizedRecipe } from "@/lib/foodSafetyRecipe";
import type { MealVote } from "@/types";

export type Mode = "roulette" | "worldcup" | "ladder" | "vote";

const MODES: { value: Mode; label: string; icon: typeof IconDice5 }[] = [
  { value: "roulette", label: "룰렛", icon: IconDice5 },
  { value: "worldcup", label: "이상형 월드컵", icon: IconTrophy },
  { value: "ladder", label: "사다리", icon: IconLadder },
  { value: "vote", label: "가족 투표", icon: IconUsers },
];

type DecisionProps = {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  selectedDate: string;
  candidatePool: string[];
  activeVote: MealVote | null;
  initialMode?: Mode;
};

const MAX_CANDIDATES = 8;

export function MealDecisionSheet({ open, ...props }: DecisionProps) {
  return open ? <MealDecisionDialog {...props} /> : null;
}

function MealDecisionDialog({
  onClose,
  workspaceId,
  selectedDate,
  candidatePool,
  activeVote,
  initialMode = "roulette",
}: Omit<DecisionProps, "open">) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [method, setMethod] = useState<"random" | "manual" | null>(null);
  const [draft, setDraft] = useState("");
  const [pool, setPool] = useState<string[]>([]);
  const [sourceRecipes, setSourceRecipes] = useState<NormalizedRecipe[]>([]);
  const [roundId, setRoundId] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  const manualCandidates = Array.from(new Set(draft.split("\n").map((name) => name.trim()).filter(Boolean)));
  const manualValid = manualCandidates.length >= 2 && manualCandidates.length <= MAX_CANDIDATES;

  const changeMethod = (value: "random" | "manual") => {
    setMethod(value);
    setPool([]);
    setError("");
  };

  const loadRandom = async () => {
    setIsLoading(true);
    setError("");
    try {
      const recipes = await getSavedRecipes();
      const byName = new Map(recipes.map((recipe) => [recipe.name, recipe]));
      const names = Array.from(byName.keys());
      for (let i = names.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [names[i], names[j]] = [names[j], names[i]];
      }
      if (names.length < 2) {
        setError("저장된 레시피가 두 개 이상 필요해요.");
        return;
      }
      setSourceRecipes(names.slice(0, MAX_CANDIDATES).map((name) => byName.get(name)!));
      setPool(names.slice(0, MAX_CANDIDATES));
      setRoundId((id) => id + 1);
    } catch {
      setError("레시피를 불러오지 못했어요. 다시 시도해 주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const registerMenu = (menu: string) => {
    const recipe = method === "random" ? sourceRecipes.find((item) => item.name === menu) : undefined;
    startTransition(() => {
      createMeal(workspaceId, {
        date: selectedDate,
        tag: currentMealTag(),
        type: "집밥",
        main_menu: menu,
        sides: [],
        memo: recipe?.steps.slice(0, 3).map((step) => step.text).join("\n"),
        ingredients: recipe?.ingredients,
        image_url: recipe?.image,
        recipe_url: recipe?.notion?.reference ?? recipe?.notion?.sourceUrl ?? recipe?.notion?.pageUrl ?? recipe?.korean?.sourceUrl,
      });
    });
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-surface text-ink backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="text-xl font-semibold">대신 골라줘</h2>
          <button type="button" onClick={onClose} aria-label="닫기" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream">
            <IconX size={18} aria-hidden />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              aria-pressed={mode === m.value}
              disabled={isLoading}
              onClick={() => { setMode(m.value); setMethod(null); setPool([]); setError(""); }}
              className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-medium disabled:opacity-50 ${mode === m.value ? "bg-ink text-cream" : "bg-cream text-stone"}`}
            >
              <m.icon size={15} className="shrink-0" aria-hidden />
              {m.label}
            </button>
          ))}
        </div>

        {mode !== "vote" && (
          <div role="group" aria-label="후보 입력 방식" className="grid grid-cols-2 gap-2">
            {(["random", "manual"] as const).map((value) => (
              <button type="button" key={value} aria-pressed={method === value} disabled={isLoading}
                onClick={() => changeMethod(value)}
                className={`min-h-11 rounded-xl border px-2 text-sm font-medium disabled:opacity-50 ${method === value ? "border-ink bg-cream text-ink" : "border-border-light text-stone"}`}>
                {value === "random" ? "랜덤 레시피" : "직접 입력"}
              </button>
            ))}
          </div>
        )}

        {mode !== "vote" && method === "random" && (
          <button type="button" onClick={loadRandom} disabled={isLoading}
            className="min-h-11 rounded-xl bg-ink px-3 text-sm font-medium text-cream disabled:opacity-50">
            {isLoading ? "레시피 불러오는 중…" : pool.length ? "후보 다시 뽑기" : "레시피 후보 뽑기"}
          </button>
        )}

        {mode !== "vote" && method === "manual" && !pool.length && (
          <form className="flex flex-col gap-2" onSubmit={(event) => {
            event.preventDefault();
            if (!manualValid) return;
            setPool(manualCandidates);
            setRoundId((id) => id + 1);
          }}>
            <label className="flex flex-col gap-1 text-sm text-stone">
              메뉴 후보 · 한 줄에 하나씩, 2~8개
              <Textarea value={draft} onChange={(event) => setDraft(event.target.value)}
                rows={4} maxLength={800} placeholder={"비빔밥\n김치찌개"}
                className="min-h-24 rounded-xl p-3 text-base focus-visible:ring-2 focus-visible:ring-ink" />
            </label>
            <button type="submit" disabled={!manualValid}
              className="min-h-11 rounded-xl bg-ink text-sm font-medium text-cream disabled:opacity-50">
              이 후보로 시작
            </button>
          </form>
        )}

        {error && <p role="alert" className="text-sm text-stone">{error}</p>}

        {mode !== "vote" && method === "manual" && pool.length > 0 && (
          <button type="button" onClick={() => setPool([])} className="min-h-11 self-end text-sm font-medium text-stone">
            후보 수정
          </button>
        )}

        {pool.length >= 2 && !isLoading && mode === "roulette" && (
          <RouletteBoard key={roundId} pool={pool} onSelect={registerMenu} isPending={isPending} actionLabel="이걸로 등록" />
        )}
        {pool.length >= 2 && !isLoading && mode === "worldcup" && (
          <WorldCupMode key={roundId} pool={pool} onRegister={registerMenu} isPending={isPending} />
        )}
        {pool.length >= 2 && !isLoading && mode === "ladder" && (
          <LadderGame key={roundId} candidates={pool} onSelect={registerMenu} isPending={isPending} actionLabel="이걸로 등록" />
        )}
        {mode === "vote" && (
          <VoteMode workspaceId={workspaceId} selectedDate={selectedDate} candidatePool={candidatePool}
            activeVote={activeVote} onClose={onClose} />
        )}
      </div>
    </dialog>
  );
}

function WorldCupMode({
  pool,
  onRegister,
  isPending,
}: {
  pool: string[];
  onRegister: (menu: string) => void;
  isPending: boolean;
}) {
  const [round, setRound] = useState<string[]>(pool);
  const [pairIndex, setPairIndex] = useState(0);
  const [nextRound, setNextRound] = useState<string[]>([]);
  const [champion, setChampion] = useState<string | null>(null);

  const roundLabel =
    round.length === 8 ? "8강" : round.length === 4 ? "4강" : round.length === 2 ? "결승" : `${round.length}개 후보`;

  const reset = () => {
    setRound(pool);
    setPairIndex(0);
    setNextRound([]);
    setChampion(null);
  };

  const pick = (winner: string) => {
    const updatedNext = [...nextRound, winner];
    if (pairIndex + 3 === round.length) updatedNext.push(round[pairIndex + 2]);
    if (pairIndex + 3 >= round.length) {
      if (updatedNext.length === 1) {
        setChampion(updatedNext[0]);
      } else {
        setRound(updatedNext);
        setNextRound([]);
        setPairIndex(0);
      }
    } else {
      setNextRound(updatedNext);
      setPairIndex(pairIndex + 2);
    }
  };

  if (champion) {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <span className="text-[14px] font-medium text-honey">우승</span>
        <span className="text-[24px] font-medium text-ink">{champion}</span>
        <div className="flex w-full gap-2">
          <button
            onClick={reset}
            className="flex-1 rounded-xl bg-cream py-3 text-[16px] font-medium text-stone"
          >
            다시하기
          </button>
          <button
            onClick={() => onRegister(champion)}
            disabled={isPending}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-honey py-3 text-[16px] font-medium text-white disabled:opacity-50"
          >
            <IconCheck size={15} /> 등록
          </button>
        </div>
      </div>
    );
  }

  const a = round[pairIndex];
  const b = round[pairIndex + 1];

  return (
    <div className="flex flex-col gap-3">
      <span className="self-center text-[14px] font-medium text-[var(--text-muted)]">
        {roundLabel}
      </span>
      <div className="flex items-stretch gap-3">
        <button
          onClick={() => pick(a)}
          className="flex min-h-24 min-w-0 flex-1 break-words items-center justify-center rounded-2xl bg-cream px-2 text-center text-[18px] font-medium text-ink"
        >
          {a}
        </button>
        <span className="self-center text-[14px] text-[var(--text-muted)]">VS</span>
        <button
          onClick={() => pick(b)}
          className="flex min-h-24 min-w-0 flex-1 break-words items-center justify-center rounded-2xl bg-cream px-2 text-center text-[18px] font-medium text-ink"
        >
          {b}
        </button>
      </div>
    </div>
  );
}

function VoteMode({
  workspaceId,
  selectedDate,
  candidatePool,
  activeVote,
  onClose,
}: {
  workspaceId: string;
  selectedDate: string;
  candidatePool: string[];
  activeVote: MealVote | null;
  onClose: () => void;
}) {
  const [candidates, setCandidates] = useState<string[]>(["", ""]);
  const [isPending, startTransition] = useTransition();

  if (activeVote) {
    return (
      <p className="py-4 text-center text-[16px] text-[var(--text-muted)]">
        이미 진행 중인 투표가 있어요. 식탁 탭에서 확인해주세요.
      </p>
    );
  }

  const updateCandidate = (i: number, value: string) => {
    setCandidates((prev) => prev.map((c, idx) => (idx === i ? value : c)));
  };

  const addCandidate = () => {
    if (candidates.length >= 4) return;
    setCandidates((prev) => [...prev, ""]);
  };

  const removeCandidate = (i: number) => {
    if (candidates.length <= 2) return;
    setCandidates((prev) => prev.filter((_, idx) => idx !== i));
  };

  const fillSuggestion = (menu: string) => {
    const emptyIndex = candidates.findIndex((c) => !c.trim());
    if (emptyIndex === -1) return;
    updateCandidate(emptyIndex, menu);
  };

  const handleStart = () => {
    const valid = candidates.map((c) => c.trim()).filter(Boolean);
    if (valid.length < 2) return;
    startTransition(async () => {
      await createMealVote(workspaceId, selectedDate, valid);
      onClose();
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[14px] text-[var(--text-muted)]">후보 2~4개를 등록하면 가족이 식탁 탭에서 투표할 수 있어요</p>
      {candidates.map((c, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            value={c}
            onChange={(e) => updateCandidate(i, e.target.value)}
            placeholder={`후보 ${i + 1}`}
            className="h-10 flex-1 rounded-xl px-3 text-[16px]"
          />
          {candidates.length > 2 && (
            <button
              onClick={() => removeCandidate(i)}
              className="text-[14px] text-stone"
              aria-label="후보 삭제"
            >
              삭제
            </button>
          )}
        </div>
      ))}
      {candidates.length < 4 && (
        <button onClick={addCandidate} className="self-start text-[14px] font-medium text-honey">
          + 후보 추가
        </button>
      )}
      {candidatePool.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {candidatePool.slice(0, 6).map((menu) => (
            <button
              key={menu}
              onClick={() => fillSuggestion(menu)}
              className="text-[14px] font-medium text-[var(--text-muted)]"
            >
              {menu}
            </button>
          ))}
        </div>
      )}
      <button
        onClick={handleStart}
        disabled={isPending}
        className="flex h-11 items-center justify-center rounded-2xl bg-ink text-[17px] font-medium text-cream disabled:opacity-50"
      >
        투표 시작하기
      </button>
    </div>
  );
}
