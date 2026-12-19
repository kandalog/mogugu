"use client";

import { useState } from "react";
import { Character } from "@/components/Character";
import { cn } from "@/lib/utils";
import type { StorePhotoProps } from "../types";

/** 店の写真。ない店や読み込めないときは「写真はまだありません」の画像を出す */
export function StorePhoto({
  src,
  alt,
  variant = "wide",
  className,
  emptyClassName,
}: StorePhotoProps) {
  const [failed, setFailed] = useState(false);
  const box =
    variant === "wide" ? "h-[132px] w-full" : "h-[84px] w-[84px] flex-none";
  const radius = variant === "wide" ? "rounded-2xl" : "rounded-xl";

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label="写真はまだありません"
        className={cn(
          "box-border flex flex-col items-center justify-center gap-1.5 bg-muted",
          variant === "square" && "border border-line",
          radius,
          box,
          className,
          emptyClassName,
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
    // 写真の URL は環境ごとにドメインが変わるため、next/image ではなく img を使う
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("box-border block object-cover", radius, box, className)}
    />
  );
}
