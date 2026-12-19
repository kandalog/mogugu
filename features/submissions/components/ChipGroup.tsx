"use client";

import { cn } from "@/lib/utils";
import type { ChipGroupProps } from "../types";

/** 選択肢から1つ選ぶ、チェックの丸がついたボタンの並び。もう一度押すと選択をやめる */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChipGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <p className="m-0 text-[13px] leading-normal font-bold tracking-[0.02em]">
        {label}
        <span className="ml-2 text-xs font-medium text-sub">なくてもOK</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? null : o.value)}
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
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
