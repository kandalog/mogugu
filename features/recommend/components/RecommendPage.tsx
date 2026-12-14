"use client";

import Link from "next/link";
import { PageHeader } from "@/features/layout/components/PageHeader";
import { LoadError } from "@/features/status/components/LoadError";
import { StorePhoto } from "@/features/stores/components/StorePhoto";
import { useRecommendedStores } from "@/features/stores/hooks/useStores";
import { formatStoreMeta } from "@/features/stores/lib/format";

/** おすすめ：来訪者向けに、管理者が選んだ3軒を出す */
export function RecommendPage() {
  const { data, error, isLoading, isValidating, mutate } =
    useRecommendedStores();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        tone="bg-mint"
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
          <p role="status" className="m-0 text-base font-black">
            もぐもぐ読み込み中…
          </p>
        </main>
      ) : error || !data ? (
        <LoadError onRetry={() => void mutate()} retrying={isValidating} />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-[18px] pb-5">
          {data.stores.length === 0 && (
            <p className="m-0 rounded-2xl border-2 border-dashed border-ink px-4 py-7 text-center text-base font-black">
              おすすめのお店は準備中です
            </p>
          )}
          {data.stores.map((store) => {
            const meta = formatStoreMeta(store);
            const reason = store.recommendReason ?? store.comment;
            return (
              <article
                key={store.id}
                className="flex flex-col gap-2.5 rounded-2xl border-2 border-ink bg-white p-3.5 shadow-pop"
              >
                <StorePhoto src={store.photoUrl} alt={`${store.name}の写真`} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h2 className="m-0 text-lg leading-tight font-black break-words">
                    {store.name}
                  </h2>
                  {meta && (
                    <p className="m-0 text-[13px] font-bold text-sub">{meta}</p>
                  )}
                </div>
                {reason && (
                  <p className="m-0 text-sm leading-relaxed break-words">
                    {reason}
                  </p>
                )}
                <a
                  href={store.googleMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center justify-center rounded-full bg-ink text-sm font-bold text-paper no-underline"
                >
                  マップで開く
                  <span className="sr-only">
                    （{store.name}、Googleマップが新しいタブで開きます）
                  </span>
                </a>
              </article>
            );
          })}
          <div className="flex gap-2.5">
            <Link
              href="/kitchen-car"
              className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-ink bg-white px-2 text-center text-[13px] font-bold no-underline"
            >
              今日のキッチンカー
            </Link>
            <Link
              href="/"
              className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-ink bg-white px-2 text-center text-[13px] font-bold no-underline"
            >
              全部のお店を見る
            </Link>
          </div>
        </main>
      )}
    </div>
  );
}
