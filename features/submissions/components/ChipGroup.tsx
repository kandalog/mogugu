"use client";

import { cn } from "@/lib/utils";
import type { ChipOption } from "../types";

type Props<T extends string> = {
  label: string;
  options: ChipOption<T>[];
  value: T | null | undefined;
  onChange: (value: T | null) => void;
};

/** 選択肢から1つ選ぶ丸いボタンの並び。もう一度押すと選択をやめる */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <p className="m-0 text-sm leading-normal font-black">{label}</p>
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
                "min-h-11 rounded-full border-2 border-ink px-4 text-sm font-bold text-ink",
                on ? "bg-yellow" : "bg-white",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
