"use client";

import Link from "next/link";
import { Character } from "@/components/Character";
import { PageHeader } from "@/features/layout/components/PageHeader";
import { LoadError } from "@/features/status/components/LoadError";
import { useRecommendedStores } from "@/features/stores/hooks/useStores";
import { PRICE_RANGE_LABELS } from "@/lib/constants";
import { RecommendPhoto } from "./RecommendPhoto";

/** おすすめ：来訪者向けに、管理者が選んだ3軒を出す */
export function RecommendPage() {
  const { data, error, isLoading, isValidating, mutate } =
    useRecommendedStores();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title={
          <>
            原宿オフィスへ
            <br />
            ようこそ
          </>
        }
        description="はじめて来た人に、まずこの3軒。"
      />
      {isLoading ? (
        <main
          aria-busy="true"
          className="flex flex-1 items-center justify-center p-5"
        >
          <p
            role="status"
            className="m-0 flex items-center gap-2.5 text-base font-black"
          >
            <Character size={36} />
            もぐもぐ読み込み中…
          </p>
        </main>
      ) : error || !data ? (
        <LoadError onRetry={() => void mutate()} retrying={isValidating} />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-4 pb-6">
          {data.stores.length === 0 && (
            <p className="m-0 rounded-[20px] border border-dashed border-line-strong px-4 py-7 text-center text-base font-black">
              おすすめのお店は準備中です
            </p>
          )}
          {data.stores.map((store, i) => {
            const tags = [
              store.genre,
              store.priceRange ? PRICE_RANGE_LABELS[store.priceRange] : null,
              store.walkMinutes !== null ? `徒歩${store.walkMinutes}分` : null,
            ].filter((t): t is string => !!t);
            const reason = store.recommendReason ?? store.comment;
            return (
              <article
                key={store.id}
                className="flex flex-none gap-3 rounded-[20px] bg-white p-2.5 shadow-card"
              >
                <div className="relative w-[104px] flex-none self-stretch overflow-hidden rounded-[14px] bg-muted">
                  <RecommendPhoto
                    src={store.photoUrl}
                    alt={`${store.name}の写真`}
                  />
                  <span className="absolute top-1.5 left-1.5 flex size-7 items-center justify-center rounded-full bg-accent text-sm leading-none font-black">
                    <span className="sr-only">おすすめ</span>
                    {i + 1}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1 py-0.5">
                  <h2 className="m-0 text-lg leading-[1.3] font-black break-words">
                    {store.name}
                  </h2>
                  {tags.length > 0 && (
                    <ul
                      aria-label="ジャンル・値段・距離"
                      className="m-0 flex list-none flex-wrap gap-1 p-0"
                    >
                      {tags.map((t) => (
                        <li
                          key={t}
                          className="rounded-full bg-paper px-2 py-[3px] text-[11px] leading-[1.4] font-bold"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                  {reason && (
                    <p className="m-0 text-[13px] leading-[1.55] break-words">
                      {reason}
                    </p>
                  )}
                  <a
                    href={store.googleMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    // 見た目は小さめのボタンだが、押せる範囲は上下に広げて44pxにする
                    className="relative mt-0.5 flex min-h-8 items-center gap-1 self-start rounded-full bg-ink px-3 text-xs font-bold text-white no-underline before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']"
                  >
                    <svg
                      aria-hidden="true"
                      width="14"
                      height="14"
                      viewBox="0 0 22 22"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M11 20s6-5.6 6-10a6 6 0 0 0-12 0c0 4.4 6 10 6 10z" />
                      <circle cx="11" cy="10" r="2" />
                    </svg>
                    マップで開く
                    <span className="sr-only">
                      （{store.name}、Googleマップが新しいタブで開きます）
                    </span>
                  </a>
                </div>
              </article>
            );
          })}
          <div className="flex gap-2.5">
            <Link href="/kitchen-car" className={subLink}>
              今日のキッチンカー
            </Link>
            <Link href="/" className={subLink}>
              全部のお店を見る
            </Link>
          </div>
        </main>
      )}
    </div>
  );
}

const subLink =
  "flex min-h-12 flex-1 items-center justify-center rounded-xl border border-line bg-white px-2 text-center text-[13px] font-bold no-underline";
