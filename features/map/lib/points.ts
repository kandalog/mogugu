import type { KitchenCarWeekDto } from "@/backend/domain/kitchenCar";
import type { StoreDto } from "@/backend/domain/store";
import type { MapPoint } from "../types";

export const storePointId = (id: number) => `store-${id}`;
export const spotPointId = (id: string) => `spot-${id}`;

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
