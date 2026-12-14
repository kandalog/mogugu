import { formatStoreMeta } from "../lib/format";
import type { StoreCardProps } from "../types";
import { StorePhoto } from "./StorePhoto";

/** 一覧の店のカード：写真・店名・ジャンル/価格/徒歩・ひとこと・マップで開く */
export function StoreCard({ store }: StoreCardProps) {
  const meta = formatStoreMeta(store);
  return (
    <article className="flex flex-col gap-3 rounded-2xl border-2 border-ink bg-white p-3.5 shadow-pop">
      <StorePhoto src={store.photoUrl} alt={`${store.name}の写真`} />
      <div className="flex min-w-0 flex-col gap-1.5">
        <h2 className="m-0 text-[17px] leading-tight font-black break-words">
          {store.name}
        </h2>
        {meta && <p className="m-0 text-[13px] font-bold text-sub">{meta}</p>}
        {store.comment && (
          <p className="m-0 text-sm leading-normal break-words">
            {store.comment}
          </p>
        )}
        <a
          href={store.googleMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 flex min-h-11 items-center self-start text-sm font-bold"
        >
          マップで開く
          <span className="sr-only">
            （{store.name}、Googleマップが新しいタブで開きます）
          </span>
        </a>
      </div>
    </article>
  );
}
