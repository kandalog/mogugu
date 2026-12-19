import { Character } from "@/components/Character";
import type { LoadErrorProps } from "../types";

/** 読み込みエラー：読み込めなかった旨と、もう一度読み込むボタン */
export function LoadError({ onRetry, retrying = false }: LoadErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-3.5 px-6 py-6 text-center"
    >
      <Character face="troubled" size={96} />
      <h2 className="m-0 text-2xl leading-snug font-black">
        うまく読み込めませんでした
      </h2>
      <p className="m-0 text-sm leading-[1.8] font-bold">
        通信の調子が悪いようです。
        <br />
        少し待ってから、もう一度ためしてください。
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-2 flex min-h-[54px] w-full items-center justify-center rounded-full border border-transparent bg-accent text-base font-black text-ink shadow-accent disabled:opacity-60"
      >
        {retrying ? "読み込み中…" : "もう一度読み込む"}
      </button>
    </div>
  );
}
