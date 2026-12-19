"use client";

import { useState } from "react";
import { GenreIcon } from "@/components/GenreIcon";
import { useStores } from "@/features/stores/hooks/useStores";
import { cn } from "@/lib/utils";

/** 列ごとの写真の高さと、流れる速さ・向き（デザインのとおり） */
const COLUMNS = [
  {
    heights: [140, 96, 170],
    offset: 0,
    duration: 19,
    delay: -3,
    reverse: false,
  },
  {
    heights: [110, 160, 120],
    offset: -60,
    duration: 24,
    delay: -8,
    reverse: true,
  },
  {
    heights: [180, 100, 130],
    offset: -20,
    duration: 16,
    delay: -1,
    reverse: false,
  },
  {
    heights: [96, 150, 110],
    offset: -90,
    duration: 26,
    delay: -12,
    reverse: true,
  },
  {
    heights: [130, 170, 100],
    offset: -40,
    duration: 21,
    delay: -6,
    reverse: false,
  },
];

/** 写真がまだないときに代わりに並べる色 */
const TILE_COLORS = ["bg-peach", "bg-mint", "bg-pink", "bg-sky", "bg-muted"];

/** ガチャを引く前の、料理の写真がゆっくり流れる飾り。写真のあるお店がなければ色の板を流す */
export function FoodFlow() {
  const { data } = useStores();
  // 読み込めなかった写真は外して、壊れた画像が流れないようにする
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set());
  const photos = (data?.stores ?? [])
    .map((s) => s.photoUrl)
    .filter((url): url is string => !!url && !broken.has(url));

  return (
    <div
      aria-hidden="true"
      className="-mx-5 flex min-h-[200px] flex-1 items-start justify-center gap-2 self-stretch overflow-hidden"
    >
      {COLUMNS.map((col, c) => {
        // 同じ並びを2回つなげて、半分まで流したら最初に戻ると切れ目なく見える
        const tiles = [...col.heights, ...col.heights];
        return (
          <div
            key={c}
            className="w-[104px] flex-none animate-food-flow"
            style={{
              marginTop: col.offset,
              animationDuration: `${col.duration}s`,
              animationDelay: `${col.delay}s`,
              animationDirection: col.reverse ? "reverse" : "normal",
            }}
          >
            {tiles.map((h, i) => {
              const photo = photos.length
                ? photos[(c * 3 + i) % photos.length]
                : null;
              const box = "mb-2 block w-full rounded-xl";
              return photo ? (
                // 写真の URL は環境ごとにドメインが変わるため、next/image ではなく img を使う
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={photo}
                  alt=""
                  loading="lazy"
                  onError={() => setBroken((b) => new Set(b).add(photo))}
                  className={cn(box, "object-cover")}
                  style={{ height: h }}
                />
              ) : (
                <div
                  key={i}
                  className={cn(
                    box,
                    "flex items-center justify-center text-sub/40",
                    TILE_COLORS[(c + i) % TILE_COLORS.length],
                  )}
                  style={{ height: h }}
                >
                  <GenreIcon genre="弁当" size={30} />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
