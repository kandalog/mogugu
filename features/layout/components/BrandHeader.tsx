import Link from "next/link";
import { Character } from "@/components/Character";

/** 一覧などで使う、大きなロゴと「店を教える」のあるヘッダー */
export function BrandHeader() {
  return (
    <header className="flex flex-none flex-col gap-1.5 border-b-2 border-ink bg-yellow px-5 pt-5 pb-3.5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="m-0 flex min-w-0 items-center gap-1.5 text-[clamp(22px,7.6vw,30px)] leading-none font-black tracking-[0.02em] whitespace-nowrap min-[375px]:gap-2">
          <Character size={42} className="size-[clamp(32px,10.7vw,42px)]" />
          もぐぐ
          <span className="rounded-full bg-ink px-1.5 py-1.5 text-[clamp(11px,3.6vw,14px)] font-bold tracking-normal whitespace-nowrap text-paper min-[375px]:px-2">
            【原宿】
          </span>
        </h1>
        <Link
          href="/submit"
          className="flex min-h-11 flex-none items-center rounded-full border-2 border-ink bg-white px-2.5 text-[13px] font-bold whitespace-nowrap no-underline shadow-pop-sm min-[375px]:px-3.5 min-[375px]:text-sm"
        >
          店を教える
        </Link>
      </div>
      <p className="m-0 text-[13px] font-bold">
        原宿オフィスまわりの、みんなのごはん帳
      </p>
    </header>
  );
}
