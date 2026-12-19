import type { StoreDto, StoreFilter } from "../types";

/** 一覧の絞り込み（ジャンル、価格）。並び順はそのまま */
export function filterStores(
  stores: StoreDto[],
  filter: StoreFilter,
): StoreDto[] {
  return stores.filter((s) => {
    if (filter.genre !== "すべて" && s.genre !== filter.genre) return false;
    if (filter.cheap && s.priceRange !== "under_1000") return false;
    return true;
  });
}
