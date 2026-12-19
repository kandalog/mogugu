"use client";

import { useEffect, useRef, useState } from "react";
import { Character } from "@/components/Character";
import { GenreIcon } from "@/components/GenreIcon";
import { PageHeader } from "@/features/layout/components/PageHeader";
import { LoadError } from "@/features/status/components/LoadError";
import { KITCHEN_CAR_SPOT_IDS, type KitchenCarSpotId } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useKitchenCarWeek } from "../hooks/useKitchenCarWeek";
import { formatDayName, initialDayIndex } from "../lib/format";
import { SPOT_DOT, SPOT_TONE } from "../lib/spotTone";
import type { KitchenCarWeekProps, SelectedSpot } from "../types";
import { KitchenCarSheet } from "./KitchenCarSheet";

/** キッチンカー：A・Bの今日の出店と今週の予定 */
export function KitchenCarPage() {
  const { data, error, isLoading, isValidating, mutate } = useKitchenCarWeek();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="キッチンカー"
        description="近くの2か所に、毎日ちがうお店が来ます。"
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
        <KitchenCarWeek
          // 日付が変わって週や「今日」が変わったら、選んだ曜日を今日に戻す
          key={`${data.days[0]?.date}-${data.todayIndex}`}
          week={data}
        />
      )}
    </div>
  );
}

function KitchenCarWeek({ week }: KitchenCarWeekProps) {
  const [dayIndex, setDayIndex] = useState(() =>
    initialDayIndex(week.todayIndex),
  );
  const [openSpot, setOpenSpot] = useState<KitchenCarSpotId | null>(null);
  const spotButtons = useRef<
    Partial<Record<KitchenCarSpotId, HTMLButtonElement | null>>
  >({});
  const lastOpened = useRef<KitchenCarSpotId | null>(null);
  // ほかの画面に移ったら詳細を閉じる（戻ったときに詳細が開いたままにならないように）
  useEffect(() => () => setOpenSpot(null), []);
  const day = week.days[dayIndex];
  const isNextWeek = week.todayIndex === null;

  const selected: SelectedSpot | null = (() => {
    if (!openSpot) return null;
    const entry = day.entries[openSpot];
    const spot = week.spots.find((s) => s.id === openSpot);
    return entry && spot ? { spot, day, entry, isNextWeek } : null;
  })();

  return (
    <>
      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-4 pb-5">
        <div
          role="group"
          aria-label="曜日"
          className="flex gap-0.5 rounded-card bg-white px-1.5 py-2 shadow-card"
        >
          {week.days.map((d, i) => {
            const on = i === dayIndex;
            return (
              <button
                key={d.date}
                type="button"
                aria-pressed={on}
                aria-label={`${d.weekday}曜日${d.isToday ? "（今日）" : ""}`}
                onClick={() => {
                  setDayIndex(i);
                  setOpenSpot(null);
                }}
                className="flex flex-1 flex-col items-center gap-[5px] border-0 bg-transparent p-0 text-ink"
              >
                <span className="min-h-3 text-[10px] leading-tight font-bold text-today">
                  {d.isToday ? "今日" : ""}
                </span>
                <span
                  className={cn(
                    "flex size-[46px] items-center justify-center rounded-full text-lg leading-none font-black",
                    on ? "bite bg-accent" : "bg-paper",
                  )}
                >
                  {d.weekday}
                </span>
                <span aria-hidden="true" className="flex gap-1">
                  {KITCHEN_CAR_SPOT_IDS.map((id) => (
                    <span
                      key={id}
                      className={cn(
                        "size-1.5 rounded-full",
                        d.entries[id] ? SPOT_DOT[id] : "bg-off",
                      )}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <h2 className="m-0 text-base font-black">
          {formatDayName(day, isNextWeek)}のキッチンカー
        </h2>

        {week.spots.map((spot) => {
          const entry = day.entries[spot.id];
          return (
            <div
              key={spot.id}
              // 切り欠きの mask でボタンのフォーカス枠も切れるので、外側に枠を出す
              className="rounded-[20px] drop-shadow-[0_6px_14px_rgba(22,24,29,0.10)] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
            >
              <button
                type="button"
                disabled={!entry}
                ref={(el) => {
                  spotButtons.current[spot.id] = el;
                }}
                onClick={() => {
                  lastOpened.current = spot.id;
                  setOpenSpot(spot.id);
                }}
                aria-haspopup="dialog"
                className="ticket flex min-h-[104px] w-full items-stretch overflow-hidden rounded-[20px] border-0 bg-white p-0 text-left text-ink focus-visible:outline-none"
              >
                <span className="relative w-[88px] flex-none overflow-hidden border-r-2 border-dashed border-ink/28 bg-muted">
                  {entry?.photoUrl && (
                    // コードに書いた任意の URL の写真を表示するため、next/image ではなく img を使う
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.photoUrl}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 block size-full object-cover"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-2 bottom-2 flex h-[26px] items-center justify-center gap-1 rounded-full",
                      SPOT_TONE[spot.id],
                    )}
                  >
                    <GenreIcon genre="キッチンカー" size={16} />
                    <span className="text-[15px] leading-none font-black">
                      {spot.id}
                    </span>
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-center gap-[3px] py-3.5 pr-1 pl-4">
                  <span className="text-xs text-sub">
                    スポット{spot.id}・{spot.name}
                  </span>
                  <span className="text-xl leading-[1.3] font-black break-words">
                    {entry?.menu ?? "出店なし"}
                  </span>
                  {/* 出店なしの日も同じ行数にして、曜日を変えてもカードの大きさが変わらないようにする */}
                  <span
                    className={cn(
                      "text-[13px] leading-normal font-bold",
                      !entry && "text-sub",
                    )}
                  >
                    {entry?.carName ?? "この日はお休みです"}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mr-3.5 flex size-8 flex-none items-center justify-center self-center rounded-full bg-paper",
                    !entry && "invisible",
                  )}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 2.5l4.5 4.5L5 11.5" />
                  </svg>
                </span>
              </button>
            </div>
          );
        })}

        <section className="mt-1 flex flex-col gap-2.5">
          <h2 className="m-0 text-base font-black">
            {isNextWeek ? "来週の予定" : "今週の予定"}
          </h2>
          <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-[20px] border border-line bg-white text-sm leading-[1.45]">
            <caption className="sr-only">曜日ごとのスポットA・Bの出店</caption>
            <tbody>
              {week.days.map((d, i) => (
                <tr
                  key={d.date}
                  className={i === dayIndex ? "bg-highlight" : undefined}
                >
                  <th
                    scope="row"
                    className={cn(
                      "w-[46px] py-2.5 pl-3.5 text-center align-middle text-lg font-black",
                      i > 0 && "border-t border-line",
                    )}
                  >
                    {d.weekday}
                  </th>
                  <td
                    className={cn(
                      "py-2.5 pr-3.5 pl-3",
                      i > 0 && "border-t border-line",
                    )}
                  >
                    {KITCHEN_CAR_SPOT_IDS.map((id) => (
                      <span
                        key={id}
                        className="mb-0.5 block break-words last:mb-0"
                      >
                        <strong className="font-black">{id}</strong>　
                        {d.entries[id]?.menu ?? "出店なし"}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="m-0 text-xs leading-relaxed text-sub">
            値段と営業時間は、カードを押すと見られます。出店は変わることがあります。
          </p>
        </section>
      </main>
      <KitchenCarSheet
        selected={selected}
        onClose={() => setOpenSpot(null)}
        onCloseFocus={() => {
          if (lastOpened.current) {
            spotButtons.current[lastOpened.current]?.focus();
          }
        }}
      />
    </>
  );
}
