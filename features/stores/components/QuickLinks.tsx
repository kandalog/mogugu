"use client";

import Link from "next/link";
import { useKitchenCarWeek } from "@/features/kitchen-cars/hooks/useKitchenCarWeek";

/** 一覧の上に置く、今日のキッチンカーとガチャへの入口 */
export function QuickLinks() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Link
        href="/kitchen-car"
        className="flex flex-col gap-1 rounded-2xl border-2 border-ink bg-mint px-3.5 py-3 no-underline shadow-pop"
      >
        <span className="text-xs font-bold">今日のキッチンカー</span>
        <TodayKitchenCars />
      </Link>
      <Link
        href="/gacha"
        className="flex flex-col justify-between gap-1 rounded-2xl border-2 border-ink bg-pink px-3.5 py-3 no-underline shadow-pop"
      >
        <span className="text-xs font-bold">迷ったら</span>
        <span className="text-lg leading-[1.35] font-black">
          ガチャで
          <br />
          決める
        </span>
      </Link>
    </div>
  );
}

function TodayKitchenCars() {
  const { data, error, isLoading } = useKitchenCarWeek();
  const body = "text-sm leading-normal font-black";

  if (isLoading) return <span className={body}>読み込み中…</span>;
  if (error || !data) return <span className={body}>予定を見る</span>;
  if (data.todayIndex === null)
    return <span className={body}>今日はお休みです</span>;

  const today = data.days[data.todayIndex];
  return (
    <span className={body}>
      {(["A", "B"] as const).map((id) => (
        <span key={id} className="block break-words">
          {id}：{today.entries[id]?.menu ?? "出店なし"}
        </span>
      ))}
    </span>
  );
}
