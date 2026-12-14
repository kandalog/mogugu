"use client";

import { useAtom } from "jotai";
import { GENRES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { storeFilterAtom } from "../atoms";
import type { MealTime, StoreFilter } from "../types";

const TIMES: { value: MealTime; label: string }[] = [
  { value: "lunch", label: "ランチ" },
  { value: "dinner", label: "ディナー" },
];
const GENRE_OPTIONS: StoreFilter["genre"][] = ["すべて", ...GENRES];

/** 一覧の絞り込み（ランチ／ディナー、ジャンル、価格、距離） */
export function StoreFilters() {
  const [filter, setFilter] = useAtom(storeFilterAtom);
  const update = (patch: Partial<StoreFilter>) =>
    setFilter((f) => ({ ...f, ...patch }));

  return (
    <section
      aria-label="絞り込み"
      className="flex flex-none flex-col gap-2.5 border-b-2 border-ink bg-white pt-3.5 pb-3"
    >
      <div role="group" aria-label="時間帯" className="flex gap-2 px-5">
        {TIMES.map((t) => {
          const on = filter.time === t.value;
          return (
            <button
              key={t.value}
              type="button"
              aria-pressed={on}
              onClick={() => update({ time: t.value })}
              className={cn(
                "min-h-11 flex-1 rounded-xl border-2 border-ink text-[15px] font-bold",
                on ? "bg-ink text-paper" : "bg-white text-ink",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      <div
        role="group"
        aria-label="ジャンル"
        className="no-scrollbar flex gap-2 overflow-x-auto px-5"
      >
        {GENRE_OPTIONS.map((g) => {
          const on = filter.genre === g;
          return (
            <button
              key={g}
              type="button"
              aria-pressed={on}
              onClick={() => update({ genre: g })}
              className={cn(
                "min-h-11 flex-none rounded-full border-2 border-ink px-4 text-sm font-bold text-ink",
                on ? "bg-yellow" : "bg-white",
              )}
            >
              {g}
            </button>
          );
        })}
      </div>
      <div
        role="group"
        aria-label="条件"
        className="no-scrollbar flex gap-2 overflow-x-auto px-5"
      >
        <ConditionChip
          label="〜1,000円"
          on={filter.cheap}
          onClick={() => update({ cheap: !filter.cheap })}
        />
        <ConditionChip
          label="徒歩5分以内"
          on={filter.near}
          onClick={() => update({ near: !filter.near })}
        />
      </div>
    </section>
  );
}

function ConditionChip({
  label,
  on,
  onClick,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "min-h-11 flex-none rounded-full border-2 border-dashed border-ink px-3.5 text-[13px] font-bold text-ink",
        on ? "bg-mint" : "bg-white",
      )}
    >
      {label}
    </button>
  );
}
