import Link from "next/link";
import { Character } from "@/components/Character";

/** 一覧などで使う、大きなロゴと「店を教える」のあるヘッダー */
export function BrandHeader() {
  return (
    <header className="flex flex-none flex-col gap-1.5 border-b-2 border-ink bg-yellow px-5 pt-5 pb-3.5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="m-0 flex items-center gap-2 text-[30px] leading-none font-black tracking-[0.02em]">
          <Character size={42} />
          もぐぐ
          <span className="rounded-full bg-ink px-2 py-1.5 text-sm font-bold tracking-normal text-paper">
            【原宿】
          </span>
        </h1>
        <Link
          href="/submit"
          className="flex min-h-11 flex-none items-center rounded-full border-2 border-ink bg-white px-3.5 text-sm font-bold no-underline shadow-pop-sm"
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
