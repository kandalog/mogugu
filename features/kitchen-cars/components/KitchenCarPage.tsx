"use client";

import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/features/layout/components/PageHeader";
import { LoadError } from "@/features/status/components/LoadError";
import { KITCHEN_CAR_SPOT_IDS, type KitchenCarSpotId } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useKitchenCarWeek } from "../hooks/useKitchenCarWeek";
import { formatDayName, initialDayIndex } from "../lib/format";
import { SPOT_TONE } from "../lib/spotTone";
import type { KitchenCarWeekProps, SelectedSpot } from "../types";
import { KitchenCarSheet } from "./KitchenCarSheet";

/** キッチンカー：A・Bの今日の出店と今週の予定 */
export function KitchenCarPage() {
  const { data, error, isLoading, isValidating, mutate } = useKitchenCarWeek();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        tone="bg-sky"
        title="キッチンカー"
        description="近くの2か所に、毎日ちがうお店が来ます。"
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
        <div role="group" aria-label="曜日" className="flex gap-1.5">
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
                className={cn(
                  "flex min-h-14 flex-1 flex-col items-center justify-center gap-px rounded-[14px] border-2 border-ink",
                  on ? "bg-ink text-paper" : "bg-white text-ink",
                )}
              >
                <span className="text-lg leading-[1.1] font-black">
                  {d.weekday}
                </span>
                <span className="min-h-[13px] text-[11px] leading-[1.2] font-bold">
                  {d.isToday ? "今日" : ""}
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
            <button
              key={spot.id}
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
              className="flex w-full items-center gap-3 rounded-2xl border-2 border-ink bg-white p-3.5 text-left text-ink shadow-pop disabled:shadow-none"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-[52px] flex-none items-center justify-center rounded-[14px] border-2 border-ink text-2xl font-black",
                  SPOT_TONE[spot.id],
                )}
              >
                {spot.id}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-xs font-bold text-sub">
                  スポット{spot.id}・{spot.name}
                </span>
                <span className="text-[19px] leading-tight font-black break-words">
                  {entry?.menu ?? "出店なし"}
                </span>
                {/* 出店なしの日も同じ行数・同じ幅にして、曜日を変えてもカードの大きさが変わらないようにする */}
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
                aria-hidden={!entry}
                className={cn(
                  "flex-none text-xs font-bold text-sub",
                  !entry && "invisible",
                )}
              >
                くわしく
              </span>
            </button>
          );
        })}

        <section className="mt-1 flex flex-col gap-2.5">
          <h2 className="m-0 text-base font-black">
            {isNextWeek ? "来週の予定" : "今週の予定"}
          </h2>
          <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border-2 border-ink bg-white text-sm leading-[1.45]">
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
                      "w-14 py-2.5 pl-3.5 text-center align-middle text-lg font-black",
                      i > 0 && "border-t-2 border-ink",
                    )}
                  >
                    {d.weekday}
                  </th>
                  <td
                    className={cn(
                      "py-2.5 pr-3.5 pl-3",
                      i > 0 && "border-t-2 border-ink",
                    )}
                  >
                    {KITCHEN_CAR_SPOT_IDS.map((id) => (
                      <span key={id} className="block break-words">
                        <strong className="font-black">{id}</strong>　
                        {d.entries[id]?.menu ?? "出店なし"}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="m-0 text-xs leading-relaxed font-bold text-sub">
            値段と営業時間は「くわしく」で見られます。出店は変わることがあります。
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
