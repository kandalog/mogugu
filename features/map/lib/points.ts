import type { KitchenCarWeekDto } from "@/backend/domain/kitchenCar";
import type { StoreDto } from "@/backend/domain/store";
import type { MapPoint } from "../types";

export const storePointId = (id: number) => `store-${id}`;
export const spotPointId = (id: string) => `spot-${id}`;

/** Googleのお店カードを出せる点なら、その Place ID。キッチンカーや Place ID 未登録の店は null */
export function googlePlaceIdOf(point: MapPoint | null): string | null {
  return point?.kind === "store" ? point.store.placeId : null;
}

/** 選んだ点を表す URL のクエリ（store=3 / spot=A）。選んでいなければ空文字 */
export function pointQuery(point: MapPoint | null): string {
  if (!point) return "";
  const params = new URLSearchParams(
    point.kind === "store"
      ? { store: String(point.store.id) }
      : { spot: point.spot.id },
  );
  return params.toString();
}

/** URL のクエリ（?store= / ?spot=）が指す点。見つからなければ null。store を優先する */
export function pointFromQuery(
  storePoints: MapPoint[],
  spotPoints: MapPoint[],
  query: { store: string | null; spot: string | null },
): MapPoint | null {
  if (query.store !== null) {
    const id = storePointId(Number(query.store));
    return storePoints.find((p) => p.id === id) ?? null;
  }
  if (query.spot !== null) {
    const id = spotPointId(query.spot);
    return spotPoints.find((p) => p.id === id) ?? null;
  }
  return null;
}

/** 位置のある店だけをピンにする */
export function toStorePoints(stores: StoreDto[]): MapPoint[] {
  return stores.flatMap((store) =>
    store.lat !== null && store.lng !== null
      ? [
          {
            kind: "store" as const,
            id: storePointId(store.id),
            label: store.name,
            lat: store.lat,
            lng: store.lng,
            store,
          },
        ]
      : [],
  );
}

/** キッチンカーの2か所をA・Bのピンにする。名札には今日のメニューを出す */
export function toSpotPoints(week: KitchenCarWeekDto | undefined): MapPoint[] {
  if (!week) return [];
  const today = week.todayIndex !== null ? week.days[week.todayIndex] : null;
  return week.spots.flatMap((spot) => {
    if (spot.lat === null || spot.lng === null) return [];
    const entry = today?.entries[spot.id] ?? null;
    return [
      {
        kind: "spot" as const,
        id: spotPointId(spot.id),
        label: `${spot.id}：${entry?.menu ?? "今日は出店なし"}`,
        lat: spot.lat,
        lng: spot.lng,
        spot,
        entry,
      },
    ];
  });
}
