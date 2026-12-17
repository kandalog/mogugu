"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Character } from "@/components/Character";
import { useKitchenCarWeek } from "@/features/kitchen-cars/hooks/useKitchenCarWeek";
import { useStores } from "@/features/stores/hooks/useStores";
import { LoadError } from "@/features/status/components/LoadError";
import { GENRES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  pointFromQuery,
  pointQuery,
  toSpotPoints,
  toStorePoints,
} from "../lib/points";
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
  // 選んでいるピンは URL（?store= / ?spot=）だけで決める。
  // 一覧の「マップで開く」やキッチンカーの「場所をマップで見る」から来たときも、ピンを押したときも同じ
  const searchParams = useSearchParams();
  const storeParam = searchParams.get("store");
  const spotParam = searchParams.get("spot");

  /** 選んだピンを URL に書く（履歴は増やさない）。Next.js が useSearchParams に反映し、選択が変わる */
  const writeSelection = useCallback((nextQuery: string) => {
    const { pathname } = window.location;
    window.history.replaceState(
      null,
      "",
      nextQuery ? `${pathname}?${nextQuery}` : pathname,
    );
  }, []);

  const stores = useStores();
  const week = useKitchenCarWeek();
  const { mutate: mutateWeek } = week;
  const retrySpots = useCallback(() => void mutateWeek(), [mutateWeek]);
  // ピンのデータは、データが変わったときだけ作り直す（毎回作るとピンが全部描き直される）
  const storePoints = useMemo(
    () => (stores.data ? toStorePoints(stores.data.stores) : []),
    [stores.data],
  );
  const spotPoints = useMemo(() => toSpotPoints(week.data), [week.data]);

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
        // URL が変わっても作り直さない（作り直すと地図の読み込みが増え、表示も戻ってしまう）
        <MapContent
          storePoints={storePoints}
          spotPoints={spotPoints}
          storeParam={storeParam}
          spotParam={spotParam}
          spotsUnavailable={!!week.error}
          onRetrySpots={retrySpots}
          onSelectionChange={writeSelection}
        />
      )}
    </div>
  );
}

// URL の書き換えでページが描き直されても、渡すものが変わらなければ描き直さない
const MapContent = memo(function MapContent({
  storePoints,
  spotPoints,
  storeParam,
  spotParam,
  spotsUnavailable,
  onRetrySpots,
  onSelectionChange,
}: MapContentProps) {
  const [genre, setGenre] = useState<MapGenreOption>("すべて");

  // URL が指すピン。指定がなければ何も選ばない（開くたびにGoogleのお店カードを出して、利用回数が増えないように）
  const target = pointFromQuery(storePoints, spotPoints, {
    store: storeParam,
    spot: spotParam,
  });
  const targetId = target?.id ?? null;
  // この画面で選んで、まだ URL に届いていない選択（URL は少し遅れて変わる）。古い順
  const [pending, setPending] = useState<(string | null)[]>([]);
  // ほかの画面から、今のジャンルでは見えないお店を指定して来たら、ジャンルを「すべて」に戻す。
  // この画面で選んだ結果として URL が変わったときは戻さない
  const [prevTargetId, setPrevTargetId] = useState(targetId);
  if (targetId !== prevTargetId) {
    setPrevTargetId(targetId);
    const index = pending.indexOf(targetId);
    if (index >= 0) setPending(pending.slice(index + 1));
    else if (
      target?.kind === "store" &&
      genre !== "すべて" &&
      target.store.genre !== genre
    )
      setGenre("すべて");
  } else if (pending.length > 0 && pending[pending.length - 1] === targetId) {
    // 今と同じピンを選び直したときは URL が変わらないので、ここで片付ける
    setPending([]);
  }

  const visibleStores = useMemo(
    () =>
      storePoints.filter(
        (p) =>
          genre === "すべて" || (p.kind === "store" && p.store.genre === genre),
      ),
    [storePoints, genre],
  );
  const points = useMemo(
    () => [...visibleStores, ...spotPoints],
    [visibleStores, spotPoints],
  );

  const selected = target && points.includes(target) ? target : null;
  const selectedId = selected?.id ?? null;

  /** ピンを選ぶ（null は選ばない）。URL を書き換えるだけで、選択は URL から決まる */
  const select = useCallback(
    (id: string | null) => {
      const point =
        [...storePoints, ...spotPoints].find((p) => p.id === id) ?? null;
      setPending((list) => [...list, point?.id ?? null]);
      onSelectionChange(pointQuery(point));
    },
    [storePoints, spotPoints, onSelectionChange],
  );

  const pickGenre = (g: MapGenreOption) => {
    setGenre(g);
    // 選んでいたお店がそのジャンルで見えなくなるなら、選ぶのをやめる（キッチンカーはいつも見える）。
    // URL にまだ届いていない選択があれば、そちらを今の選択とみなす
    const currentId =
      pending.length > 0 ? pending[pending.length - 1] : selectedId;
    const current = storePoints.find((p) => p.id === currentId);
    if (
      current?.kind === "store" &&
      g !== "すべて" &&
      current.store.genre !== g
    )
      select(null);
  };

  const viewProps = { points, selectedId, onSelect: select };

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
          // Googleマップのときは、ピンの上の吹き出しで詳細を出す
          !GOOGLE_MAPS_API_KEY && (
            <MapDetailCard key={selected.id} point={selected} />
          )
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
});
