"use client";

import Link from "next/link";
import { Character } from "@/components/Character";
import { useKitchenCarWeek } from "@/features/kitchen-cars/hooks/useKitchenCarWeek";
import { cn } from "@/lib/utils";
import { ArrowBadge } from "./ArrowBadge";

/** 一覧の上に置く、今日のキッチンカーとガチャへの入口 */
export function QuickLinks() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Link
        href="/kitchen-car"
        className="flex flex-col gap-1.5 rounded-[20px] bg-white p-3.5 no-underline shadow-card"
      >
        <span
          aria-hidden="true"
          className="mb-1 flex items-center justify-between"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-mint">
            <svg
              width="20"
              height="20"
              viewBox="0 0 22 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 6h12v9H2zM14 9h3.5l2.5 3.5V15h-6z" />
              <circle cx="6" cy="16" r="1.8" fill="var(--color-mint)" />
              <circle cx="16" cy="16" r="1.8" fill="var(--color-mint)" />
            </svg>
          </span>
          <ArrowBadge />
        </span>
        <span className="text-xs font-bold text-sub">今日のキッチンカー</span>
        <TodayKitchenCars />
      </Link>
      <Link
        href="/gacha"
        className="flex flex-col gap-1.5 rounded-[20px] bg-accent p-3.5 no-underline shadow-accent"
      >
        <span
          aria-hidden="true"
          className="mb-1 flex items-center justify-between"
        >
          <Character size={36} />
          <ArrowBadge />
        </span>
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

const SPOT_BADGE = { A: "bg-mint", B: "bg-pink" } as const;

function TodayKitchenCars() {
  const { data, error, isLoading } = useKitchenCarWeek();
  const body = "text-sm leading-[1.4] font-black";

  if (isLoading) return <span className={body}>読み込み中…</span>;
  if (error || !data) return <span className={body}>予定を見る</span>;
  if (data.todayIndex === null)
    return <span className={body}>今日はお休みです</span>;

  const today = data.days[data.todayIndex];
  return (
    <>
      {(["A", "B"] as const).map((id) => (
        <span key={id} className={cn(body, "flex items-center gap-1.5")}>
          <span
            className={cn(
              "flex size-5 flex-none items-center justify-center rounded-full text-[11px] leading-none font-black",
              SPOT_BADGE[id],
            )}
          >
            <span className="sr-only">スポット</span>
            {id}
          </span>
          <span className="min-w-0 break-words">
            {today.entries[id]?.menu ?? "出店なし"}
          </span>
        </span>
      ))}
    </>
  );
}
