"use client";

import Link from "next/link";
import { useAtom } from "jotai";
import { GenreChoice } from "@/components/GenreChoice";
import { PageHeader } from "@/features/layout/components/PageHeader";
import { GACHA_GENRES, type GachaGenre } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { gachaGenresAtom } from "../atoms";
import { useGacha } from "../hooks/useGacha";
import { toResultView } from "../lib/toResultView";
import { FoodFlow } from "./FoodFlow";

/** ガチャ：ジャンルを選んでボタンを押すと、ランダムに1軒決まる */
export function GachaPage() {
  const [genres, setGenres] = useAtom(gachaGenresAtom);
  const { trigger, data, error, isMutating, reset } = useGacha();
  const result = data?.result ?? null;

  const toggle = (g: GachaGenre) => {
    setGenres((cur) =>
      cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g],
    );
    // ジャンルを変えたら前の結果は消して、引き直してもらう
    reset();
  };

  const spin = () => {
    // 結果が出ないときの失敗は error で表示するので、ここでは握りつぶす
    trigger({ genres, excludeId: result?.id ?? null }).catch(() => {});
  };

  // 一度も引いていないあいだは、写真が流れる大きなタップ面を出す
  const started = !!data || !!error || isMutating;
  const waitText = error
    ? "うまく引けませんでした。もう一度ためしてください。"
    : data && !result
      ? "そのジャンルのお店はまだありません"
      : "ボタンを押すと、今日の一軒が決まります";

  const view = result ? toResultView(result) : null;
  const spinLabel = isMutating
    ? "もぐぐり中…"
    : result
      ? "もう一回もぐぐる"
      : "もぐぐる";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="今日のごはんガチャ"
        description="ジャンルを選んだら、あとはおまかせ。"
      />
      <main className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-5 pt-[18px] pb-5">
        <section className="flex flex-col gap-2.5">
          <h2 id="gacha-genres" className="m-0 text-sm font-black">
            気分のジャンル（選ばなければ全部から）
          </h2>
          <div
            role="group"
            aria-labelledby="gacha-genres"
            className="no-scrollbar -mx-5 flex gap-3.5 overflow-x-auto px-5"
          >
            {GACHA_GENRES.map((g) => (
              <GenreChoice
                key={g}
                genre={g}
                on={genres.includes(g)}
                onClick={() => toggle(g)}
              />
            ))}
          </div>
        </section>

        {!started ? (
          <button
            type="button"
            onClick={spin}
            className="flex min-h-[240px] flex-1 flex-col items-center justify-center gap-3 border-0 bg-transparent p-0 pb-2 text-center text-ink"
          >
            <FoodFlow />
            <span className="text-xl leading-snug font-black">
              ここをタップして、もぐぐる
            </span>
            <span className="text-[13px] leading-relaxed text-sub">
              選んだジャンルのお店から、ランダムで1軒えらびます
            </span>
          </button>
        ) : (
          <>
            <div aria-live="polite" className="flex flex-1 flex-col">
              {view ? (
                <article className="flex flex-col items-center gap-2.5 rounded-[20px] bg-white px-[18px] pt-[22px] pb-[18px] text-center shadow-card">
                  <p className="m-0 rounded-full bg-ink px-3 py-1 text-[13px] font-black text-white">
                    今日はここ
                  </p>
                  <h2 className="m-0 text-[26px] leading-[1.3] font-black break-words">
                    {view.name}
                  </h2>
                  {view.meta && (
                    <p className="m-0 text-[13px] text-sub">{view.meta}</p>
                  )}
                  {view.comment && (
                    <p className="m-0 text-sm leading-[1.6] break-words">
                      {view.comment}
                    </p>
                  )}
                  {view.external ? (
                    <a
                      href={view.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={resultLink}
                    >
                      {view.linkLabel}
                      <span className="sr-only">
                        （Googleマップが新しいタブで開きます）
                      </span>
                    </a>
                  ) : (
                    <Link href={view.href} className={resultLink}>
                      {view.linkLabel}
                    </Link>
                  )}
                </article>
              ) : (
                <div className="flex min-h-[240px] flex-1 flex-col items-center justify-center gap-3.5 rounded-[20px] border border-dashed border-line-strong p-5 text-center">
                  <svg
                    aria-hidden="true"
                    width="96"
                    height="96"
                    viewBox="0 0 96 96"
                    fill="none"
                    stroke="var(--color-ink)"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  >
                    <rect
                      x="16"
                      y="16"
                      width="64"
                      height="64"
                      rx="16"
                      fill="var(--color-accent)"
                    />
                    <circle cx="34" cy="34" r="5" fill="var(--color-ink)" />
                    <circle cx="62" cy="62" r="5" fill="var(--color-ink)" />
                    <circle cx="48" cy="48" r="5" fill="var(--color-ink)" />
                    <circle cx="62" cy="34" r="5" fill="var(--color-ink)" />
                    <circle cx="34" cy="62" r="5" fill="var(--color-ink)" />
                  </svg>
                  <p
                    className={cn(
                      "m-0 text-base leading-normal font-black",
                      error && "text-error",
                    )}
                  >
                    {isMutating ? "もぐぐり中…" : waitText}
                  </p>
                </div>
              )}
            </div>

            {error && result && (
              <p
                role="alert"
                className="m-0 rounded-xl border-2 border-error bg-white px-3.5 py-2.5 text-[13px] leading-normal font-bold text-error"
              >
                うまく引けませんでした。もう一度ためしてください。
              </p>
            )}

            <button
              type="button"
              onClick={spin}
              disabled={isMutating}
              className="min-h-[60px] flex-none rounded-full border border-transparent bg-accent text-xl font-black tracking-[0.04em] text-ink shadow-accent disabled:opacity-70"
            >
              {spinLabel}
            </button>
          </>
        )}
      </main>
    </div>
  );
}

const resultLink =
  "mt-1 flex min-h-11 items-center justify-center self-stretch rounded-full bg-ink text-sm font-bold text-white no-underline";
