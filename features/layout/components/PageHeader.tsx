import { Character } from "@/components/Character";
import type { PageHeaderProps } from "../types";

/** ガチャ・キッチンカー・おすすめで使う、画面名が大きく出るヘッダー */
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="flex flex-none flex-col gap-2 bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFFFF_50%,var(--color-paper)_100%)] px-5 pt-6 pb-4">
      <p className="m-0 flex items-center gap-2 text-base font-black">
        <Character size={30} />
        もぐぐ
        <span className="rounded-full bg-ink px-[7px] py-1 text-xs font-bold text-white">
          【原宿】
        </span>
      </p>
      <h1 className="m-0 text-[28px] leading-tight font-black">{title}</h1>
      <p className="m-0 text-sm leading-normal text-sub">{description}</p>
    </header>
  );
}
