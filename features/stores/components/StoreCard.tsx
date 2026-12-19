"use client";

import Link from "next/link";
import { useState } from "react";
import { Character } from "@/components/Character";
import { PRICE_RANGE_LABELS } from "@/lib/constants";
import type { StoreCardProps } from "../types";

const pill =
  "absolute top-3 flex min-h-7 items-center rounded-full bg-white/95 px-[11px] text-xs leading-none font-bold";

/** 一覧の店のカード：写真・店名・価格・ひとこと・マップで開く（もぐぐのマップに移動） */
export function StoreCard({ store }: StoreCardProps) {
  const [failed, setFailed] = useState(false);
  const hasPhoto = !!store.photoUrl && !failed;
  const walk = store.walkMinutes !== null ? `徒歩${store.walkMinutes}分` : null;
  const tags = [store.genre, walk].filter(Boolean).join("・");
  const hasLocation = store.lat !== null && store.lng !== null;

  return (
    <article className="flex flex-none flex-col overflow-hidden rounded-card bg-white shadow-card">
      {hasPhoto ? (
        <div className="relative">
          {/* 写真の URL は環境ごとにドメインが変わるため、next/image ではなく img を使う */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={store.photoUrl ?? undefined}
            alt={`${store.name}の写真`}
            loading="lazy"
            onError={() => setFailed(true)}
            className="block h-[236px] w-full object-cover"
          />
          {store.genre && (
            <span className={`${pill} left-3`}>{store.genre}</span>
          )}
          {walk && <span className={`${pill} right-3`}>{walk}</span>}
        </div>
      ) : (
        <div className="flex items-center gap-2.5 bg-muted px-[18px] py-3">
          <Character size={36} />
          <span className="text-xs text-sub">写真はまだありません</span>
          {tags && (
            <span className="ml-auto text-right text-xs font-bold">{tags}</span>
          )}
        </div>
      )}
      <div
        className={`flex flex-col gap-1.5 px-[18px] pt-4 ${hasLocation ? "pb-2" : "pb-[18px]"}`}
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="m-0 min-w-0 text-[19px] leading-[1.3] font-black break-words">
            {store.name}
          </h2>
          {store.priceRange && (
            <span className="flex-none text-[13px] text-sub">
              {PRICE_RANGE_LABELS[store.priceRange]}
            </span>
          )}
        </div>
        {store.comment && (
          <p className="m-0 text-sm leading-[1.6] break-words">
            {store.comment}
          </p>
        )}
        {/* 位置がない店は、マップにピンを立てられないのでボタンを出さない */}
        {hasLocation && (
          <Link
            href={`/map?store=${store.id}`}
            className="flex min-h-11 items-center gap-1.5 self-start text-sm font-bold"
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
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
            <span className="sr-only">（{store.name}の場所）</span>
          </Link>
        )}
      </div>
    </article>
  );
}
