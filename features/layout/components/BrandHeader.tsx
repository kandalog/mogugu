import Link from "next/link";
import { Character } from "@/components/Character";

/** 一覧などで使う、大きなロゴと「店を教える」のあるヘッダー */
export function BrandHeader() {
  return (
    <header className="flex flex-none flex-col gap-1.5 bg-white px-5 pt-5 pb-1.5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="m-0 flex min-w-0 items-center gap-2 text-[clamp(22px,7.6vw,30px)] leading-none font-black tracking-[0.02em] whitespace-nowrap">
          <Character size={42} className="size-[clamp(32px,10.7vw,42px)]" />
          もぐぐ
          <span className="rounded-full bg-peach px-2 py-1.5 text-[clamp(11px,3.6vw,14px)] font-bold tracking-normal whitespace-nowrap">
            【原宿】
          </span>
        </h1>
        <Link
          href="/submit"
          className="flex min-h-11 flex-none items-center rounded-full border border-line bg-white px-3.5 text-sm leading-none font-bold whitespace-nowrap no-underline shadow-button"
        >
          店を教える
        </Link>
      </div>
      <p className="m-0 text-[13px] text-sub">
        原宿オフィスまわりの、みんなのごはん帳
      </p>
    </header>
  );
}
