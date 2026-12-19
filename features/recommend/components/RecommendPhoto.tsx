"use client";

import { useState } from "react";
import { Character } from "@/components/Character";
import type { RecommendPhotoProps } from "../types";

/** おすすめのカードの左に置く写真。ない店や読み込めないときはキャラクターを出す */
export function RecommendPhoto({ src, alt }: RecommendPhotoProps) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label="写真はまだありません"
        className="flex size-full min-h-[120px] items-center justify-center"
      >
        <Character size={48} />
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
      className="absolute inset-0 block size-full object-cover"
    />
  );
}
