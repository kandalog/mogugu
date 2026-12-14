import { NEAR_WALK_MINUTES } from "@/lib/constants";
import type { StoreDto, StoreFilter } from "../types";

/** 一覧の絞り込み（ランチ／ディナー、ジャンル、価格、距離）。並び順はそのまま */
export function filterStores(
  stores: StoreDto[],
  filter: StoreFilter,
): StoreDto[] {
  return stores.filter((s) => {
    if (filter.time === "lunch" ? !s.servesLunch : !s.servesDinner)
      return false;
    if (filter.genre !== "すべて" && s.genre !== filter.genre) return false;
    if (filter.cheap && s.priceRange !== "under_1000") return false;
    if (
      filter.near &&
      (s.walkMinutes === null || s.walkMinutes > NEAR_WALK_MINUTES)
    )
      return false;
    return true;
  });
}
