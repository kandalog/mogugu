import {
  KITCHEN_CAR_GENRE,
  type GachaGenre,
  type KitchenCarSpotId,
} from "@/lib/constants";
import type { KitchenCarEntryDto } from "./kitchenCar";
import type { StoreDto } from "./store";

export type GachaCandidate =
  | { kind: "store"; id: string; store: StoreDto }
  | {
      kind: "kitchenCar";
      id: string;
      spotId: KitchenCarSpotId;
      entry: KitchenCarEntryDto;
    };

export type GachaResultDto = GachaCandidate | null;

export const storeCandidate = (store: StoreDto): GachaCandidate => ({
  kind: "store",
  id: `store-${store.id}`,
  store,
});

export const kitchenCarCandidate = (
  spotId: KitchenCarSpotId,
  entry: KitchenCarEntryDto,
): GachaCandidate => ({
  kind: "kitchenCar",
  id: `kitchen-car-${spotId}`,
  spotId,
  entry,
});

/** 選ばれたジャンルで候補を絞る。何も選ばれていなければ全部が対象 */
export function filterCandidates(
  candidates: GachaCandidate[],
  genres: readonly GachaGenre[],
): GachaCandidate[] {
  if (genres.length === 0) return candidates;
  return candidates.filter((c) =>
    c.kind === "kitchenCar"
      ? genres.includes(KITCHEN_CAR_GENRE)
      : c.store.genre !== null && genres.includes(c.store.genre),
  );
}

/**
 * 候補からランダムに1件選ぶ。
 * 候補が2件以上あるときは、直前に出たもの（excludeId）を外して同じ結果が続かないようにする。
 */
export function pickRandom(
  candidates: GachaCandidate[],
  excludeId: string | null,
  random: () => number = Math.random,
): GachaResultDto {
  let pool = candidates;
  if (excludeId && pool.length > 1)
    pool = pool.filter((c) => c.id !== excludeId);
  if (pool.length === 0) return null;
  const index = Math.min(Math.floor(random() * pool.length), pool.length - 1);
  return pool[index];
}
