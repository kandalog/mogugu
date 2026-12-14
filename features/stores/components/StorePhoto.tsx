"use client";

import { useState } from "react";
import { Character } from "@/components/Character";
import { cn } from "@/lib/utils";

type Props = {
  src: string | null;
  alt: string;
  /** "wide"：カードの上に横長で出す／"square"：マップの詳細で左に小さく出す */
  variant?: "wide" | "square";
  className?: string;
};

/** 店の写真。ない店や読み込めないときは「写真はまだありません」の画像を出す */
export function StorePhoto({ src, alt, variant = "wide", className }: Props) {
  const [failed, setFailed] = useState(false);
  const box =
    variant === "wide" ? "h-[132px] w-full" : "h-[84px] w-[84px] flex-none";

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label="写真はまだありません"
        className={cn(
          "box-border flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-ink bg-sand",
          box,
          className,
        )}
      >
        <Character size={variant === "wide" ? 52 : 48} />
        {variant === "wide" && (
          <span className="text-xs font-bold text-sub">
            写真はまだありません
          </span>
        )}
      </div>
    );
  }

  return (
    // 管理者が足す任意のURLを表示するため、next/image ではなく img を使う
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn(
        "box-border block rounded-xl border-2 border-ink object-cover",
        box,
        className,
      )}
    />
  );
}
