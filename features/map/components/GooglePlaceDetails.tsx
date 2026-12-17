"use client";

import { useEffect, useRef, useState } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import type { GooglePlaceDetailsProps } from "../types";

/**
 * Googleのお店カード（Places UI Kit の Place Details。写真・営業時間・口コミなどを出す）。
 * Place ID のあるピンや、地図にもともとあるGoogleのお店のアイコンを押したときに、地図の下側のパネルに出す。
 * 表示するたびに Places UI Kit の Query として数えられる（月10,000回まで無料）。
 * Advanced 版は料金が高く、使う機能（ボタンの配置・口コミの絞り込み）もないので使わない
 */
export function GooglePlaceDetails({
  placeId,
  onClose,
}: GooglePlaceDetailsProps) {
  const places = useMapsLibrary("places");
  const containerRef = useRef<HTMLDivElement>(null);
  // Place ID が古い・APIが使えないなどで、カードを出せなかった
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!places || !container) return;

    // Web Components なので、React の外で作って差し込む
    const details = new places.PlaceDetailsElement();
    details.append(
      new places.PlaceDetailsPlaceRequestElement({ place: placeId }),
      new places.PlaceAllContentElement(),
    );
    const onError = () => setFailed(true);
    details.addEventListener("gmp-error", onError);
    container.append(details);
    return () => {
      details.removeEventListener("gmp-error", onError);
      details.remove();
    };
  }, [places, placeId]);

  return (
    <section
      aria-label="Googleのお店の情報"
      className="absolute right-3 bottom-3 left-3 z-30 flex max-h-[55%] flex-col rounded-2xl border-2 border-ink bg-white shadow-pop"
    >
      <div className="flex flex-none justify-end px-1 pt-1">
        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className="flex size-11 items-center justify-center rounded-full text-xl leading-none font-black text-ink"
        >
          ×
        </button>
      </div>
      {failed && (
        <p role="status" className="m-0 px-4 pb-4 text-sm font-bold text-ink">
          Googleのお店の情報を読み込めませんでした。
        </p>
      )}
      <div
        ref={containerRef}
        hidden={failed}
        className="min-h-0 flex-1 overflow-y-auto rounded-b-2xl"
      />
    </section>
  );
}
