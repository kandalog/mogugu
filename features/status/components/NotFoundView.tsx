import Link from "next/link";
import { Character } from "@/components/Character";

/** 404：ページが見つからない旨と、一覧にもどるボタン */
export function NotFoundView() {
  return (
    <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto px-6 py-6 text-center">
      <p
        aria-hidden="true"
        className="m-0 flex items-center gap-1.5 text-[76px] leading-none font-black"
      >
        4<Character face="puzzled" size={84} />4
      </p>
      <h2 className="m-0 text-2xl leading-snug font-black">
        ページが見つかりません
      </h2>
      <p className="m-0 text-sm leading-[1.8] font-bold">
        ここには、ごはんはありませんでした。
        <br />
        URLが変わったか、まちがっているかもしれません。
      </p>
      <Link
        href="/"
        className="mt-2 flex min-h-[54px] w-full items-center justify-center rounded-full border border-transparent bg-accent text-base font-black no-underline shadow-accent"
      >
        一覧にもどる
      </Link>
    </main>
  );
}
