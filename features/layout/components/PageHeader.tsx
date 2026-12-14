import { Character } from "@/components/Character";
import { cn } from "@/lib/utils";
import type { PageHeaderProps } from "../types";

/** ガチャ・キッチンカー・おすすめで使う、画面名が大きく出るヘッダー */
export function PageHeader({ title, description, tone }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-none flex-col gap-2 border-b-2 border-ink px-5 pt-5 pb-4",
        tone,
      )}
    >
      <p className="m-0 flex items-center gap-2 text-base font-black">
        <Character size={30} />
        もぐぐ
        <span className="rounded-full bg-ink px-[7px] py-1 text-xs font-bold text-paper">
          【原宿】
        </span>
      </p>
      <h1 className="m-0 text-[28px] leading-tight font-black">{title}</h1>
      <p className="m-0 text-sm leading-normal font-bold">{description}</p>
    </header>
  );
}
