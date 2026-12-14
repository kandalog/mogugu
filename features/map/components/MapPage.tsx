"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Character } from "@/components/Character";
import { useKitchenCarWeek } from "@/features/kitchen-cars/hooks/useKitchenCarWeek";
import { useStores } from "@/features/stores/hooks/useStores";
import { LoadError } from "@/features/status/components/LoadError";
import { GENRES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { spotPointId, toSpotPoints, toStorePoints } from "../lib/points";
import type { MapContentProps, MapGenreOption } from "../types";
import { GoogleMapView } from "./GoogleMapView";
import { IllustratedMap } from "./IllustratedMap";
import { MapDetailCard } from "./MapDetailCard";

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const GOOGLE_MAPS_MAP_ID =
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

const GENRE_OPTIONS: MapGenreOption[] = ["すべて", ...GENRES];

/** マップ：店名つきのピンと、今日のキッチンカーA・Bのピン。ピンを押すと詳細が出る */
export function MapPage() {
  // キッチンカーの詳細から「場所をマップで見る」で来たときは、そのスポットを選んでおく
  const spotParam = useSearchParams().get("spot");
  const stores = useStores();
  const week = useKitchenCarWeek();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-none items-center gap-2 border-b-2 border-ink bg-yellow px-5 py-3.5">
        <Character size={36} />
        <h1 className="m-0 text-[22px] leading-tight font-black">
          もぐぐ【原宿】
        </h1>
      </header>
      {stores.isLoading ? (
        <main
          aria-busy="true"
          className="flex flex-1 items-center justify-center p-5"
        >
          <p role="status" className="m-0 text-base font-black">
            もぐもぐ読み込み中…
          </p>
        </main>
      ) : stores.error || !stores.data ? (
        <LoadError
          onRetry={() => {
            void stores.mutate();
            void week.mutate();
          }}
          retrying={stores.isValidating}
        />
      ) : (
        <MapContent
          key={spotParam ?? ""}
          storePoints={toStorePoints(stores.data.stores)}
          spotPoints={toSpotPoints(week.data)}
          initialSpotId={spotParam}
          spotsUnavailable={!!week.error}
          onRetrySpots={() => void week.mutate()}
        />
      )}
    </div>
  );
}

function MapContent({
  storePoints,
  spotPoints,
  initialSpotId,
  spotsUnavailable,
  onRetrySpots,
}: MapContentProps) {
  const [genre, setGenre] = useState<MapGenreOption>("すべて");
  // undefined のあいだは「まだ選んでいない」。開いた時点で1軒の詳細を出すために使う
  const [selection, setSelection] = useState<string | null | undefined>(
    undefined,
  );

  const visibleStores = storePoints.filter(
    (p) =>
      genre === "すべて" || (p.kind === "store" && p.store.genre === genre),
  );
  const points = [...visibleStores, ...spotPoints];

  const initialSpot = initialSpotId
    ? spotPoints.find((p) => p.id === spotPointId(initialSpotId))
    : undefined;
  const defaultId = initialSpot?.id ?? visibleStores[0]?.id ?? null;
  const selectedId = selection === undefined ? defaultId : selection;
  const selected = points.find((p) => p.id === selectedId) ?? null;

  const pickGenre = (g: MapGenreOption) => {
    setGenre(g);
    const first = storePoints.find(
      (p) => g === "すべて" || (p.kind === "store" && p.store.genre === g),
    );
    setSelection(first?.id ?? null);
  };

  const viewProps = { points, selectedId, onSelect: setSelection };

  return (
    <>
      <div
        role="group"
        aria-label="ジャンル"
        className="no-scrollbar flex flex-none gap-2 overflow-x-auto border-b-2 border-ink bg-white px-5 py-3"
      >
        {GENRE_OPTIONS.map((g) => {
          const on = genre === g;
          return (
            <button
              key={g}
              type="button"
              aria-pressed={on}
              onClick={() => pickGenre(g)}
              className={cn(
                "min-h-11 flex-none rounded-full border-2 border-ink px-4 text-sm font-bold text-ink",
                on ? "bg-yellow" : "bg-white",
              )}
            >
              {g}
            </button>
          );
        })}
      </div>
      <main className="relative min-h-[300px] flex-1 overflow-hidden">
        {GOOGLE_MAPS_API_KEY ? (
          <GoogleMapView
            apiKey={GOOGLE_MAPS_API_KEY}
            mapId={GOOGLE_MAPS_MAP_ID}
            {...viewProps}
          />
        ) : (
          <IllustratedMap {...viewProps} />
        )}
        {spotsUnavailable && (
          <div
            role="status"
            className="absolute top-2 left-2 z-20 flex max-w-[62%] items-center gap-2 rounded-xl border-2 border-ink bg-white py-1 pr-1 pl-2.5 text-[11px] leading-[1.4] font-bold"
          >
            <span>キッチンカーの場所を読み込めませんでした</span>
            <button
              type="button"
              onClick={onRetrySpots}
              className="min-h-11 flex-none rounded-lg border-2 border-ink bg-yellow px-2 text-xs font-bold text-ink"
            >
              再読み込み
            </button>
          </div>
        )}
        {selected ? (
          <MapDetailCard point={selected} />
        ) : (
          <p
            role="status"
            className="absolute bottom-3 left-1/2 m-0 -translate-x-1/2 rounded-full border border-ink bg-white px-3.5 py-1.5 text-xs leading-[1.4] font-bold whitespace-nowrap"
          >
            {visibleStores.length === 0
              ? "この条件のお店はまだありません"
              : "ピンを押すと詳細が出ます"}
          </p>
        )}
      </main>
    </>
  );
}
