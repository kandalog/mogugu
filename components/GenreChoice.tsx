import { cn } from "@/lib/utils";
import { GenreIcon } from "./GenreIcon";
import type { GenreChoiceProps } from "./types";

/** ジャンルを選ぶ丸いボタン（アイコンと名前）。選ぶとオレンジになり、かじったような欠けが付く */
export function GenreChoice({ genre, on, onClick }: GenreChoiceProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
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
        <GenreIcon genre={genre} />
      </span>
      <span
        className={cn(
          "text-xs leading-tight font-bold whitespace-nowrap",
          on ? "text-ink" : "text-sub",
        )}
      >
        {genre}
      </span>
    </button>
  );
}
