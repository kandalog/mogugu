"use client";

import { useAtom } from "jotai";
import { GenreIcon } from "@/components/GenreIcon";
import { GENRES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { storeFilterAtom } from "../atoms";
import type { ConditionChipProps, StoreFilter } from "../types";

const GENRE_OPTIONS: StoreFilter["genre"][] = ["すべて", ...GENRES];

/** 一覧の絞り込み（ジャンル、価格） */
export function StoreFilters() {
  const [filter, setFilter] = useAtom(storeFilterAtom);
  const update = (patch: Partial<StoreFilter>) =>
    setFilter((f) => ({ ...f, ...patch }));

  return (
    <section
      aria-label="絞り込み"
      className="flex flex-none flex-col gap-2.5 bg-[linear-gradient(180deg,#FFFFFF_0%,var(--color-paper)_100%)] pt-3.5 pb-3"
    >
      <div
        role="group"
        aria-label="ジャンル"
        className="no-scrollbar flex gap-3 overflow-x-auto px-5 pt-0.5"
      >
        {GENRE_OPTIONS.map((g) => {
          const on = filter.genre === g;
          return (
            <button
              key={g}
              type="button"
              aria-pressed={on}
              onClick={() => update({ genre: g })}
              className="flex min-w-14 flex-none flex-col items-center gap-1.5 border-0 bg-transparent p-0 text-ink"
            >
              <span
                className={cn(
                  "flex size-[52px] items-center justify-center rounded-full",
                  on
                    ? "bite bg-accent"
                    : "bg-white shadow-[inset_0_0_0_1px_var(--color-line)]",
                )}
              >
                <GenreIcon genre={g} />
              </span>
              <span
                className={cn(
                  "text-xs leading-tight font-bold whitespace-nowrap",
                  on ? "text-ink" : "text-sub",
                )}
              >
                {g}
              </span>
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
      </div>
    </section>
  );
}

function ConditionChip({ label, on, onClick }: ConditionChipProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "flex min-h-11 flex-none items-center gap-2 rounded-full border border-line py-0 pr-4 pl-2.5 text-[13px] font-bold text-ink",
        on ? "bg-peach" : "bg-white",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[22px] flex-none items-center justify-center rounded-full",
          on
            ? "bg-accent"
            : "bg-white shadow-[inset_0_0_0_1.5px_var(--color-line-strong)]",
        )}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={on ? "visible" : "invisible"}
        >
          <path d="M2.5 6.2l2.3 2.3 4.7-5" />
        </svg>
      </span>
      {label}
    </button>
  );
}
