import Link from "next/link";
import { StorePhoto } from "@/features/stores/components/StorePhoto";
import { formatStoreMeta } from "@/features/stores/lib/format";
import { cn } from "@/lib/utils";
import type { MapDetailCardProps } from "../types";

/** ピンを押したときに、地図の下側に重ねて出す詳細 */
export function MapDetailCard({ point }: MapDetailCardProps) {
  const linkClass =
    "flex min-h-11 items-center self-start text-[13px] font-bold";
  return (
    <article
      aria-live="polite"
      aria-label={
        point.kind === "store"
          ? point.store.name
          : `キッチンカー スポット${point.spot.id}`
      }
      className="absolute right-3 bottom-3 left-3 flex flex-col gap-1 rounded-2xl border-2 border-ink bg-white px-3.5 pt-3 pb-1 shadow-pop"
    >
      <div className="flex items-start gap-3">
        {point.kind === "store" && (
          <StorePhoto
            src={point.store.photoUrl}
            alt={`${point.store.name}の写真`}
            variant="square"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            {point.kind === "spot" && (
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-[26px] flex-none items-center justify-center rounded-lg border-2 border-ink text-[13px] leading-none font-black",
                  point.spot.id === "A" ? "bg-mint" : "bg-pink",
                )}
              >
                {point.spot.id}
              </span>
            )}
            <h2 className="m-0 min-w-0 flex-1 text-[15px] leading-snug font-black break-words">
              {point.label}
            </h2>
          </div>
          {point.kind === "store" ? (
            <>
              <p className="m-0 text-xs leading-normal font-bold text-sub">
                {formatStoreMeta(point.store)}
              </p>
              {point.store.comment && (
                <p className="m-0 text-[13px] leading-relaxed break-words">
                  {point.store.comment}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="m-0 text-xs leading-normal font-bold text-sub">
                キッチンカー・スポット{point.spot.id}・{point.spot.name}
              </p>
              <p className="m-0 text-[13px] leading-relaxed">
                {point.entry
                  ? point.entry.carName
                  : "今日はこの場所に出店がありません"}
              </p>
            </>
          )}
        </div>
      </div>
      {point.kind === "store" ? (
        <a
          href={point.store.googleMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          マップで開く
          <span className="sr-only">
            （Googleマップが新しいタブで開きます）
          </span>
        </a>
      ) : (
        <Link href="/kitchen-car" className={linkClass}>
          キッチンカーの予定を見る
        </Link>
      )}
    </article>
  );
}
