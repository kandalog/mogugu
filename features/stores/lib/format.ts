import { PRICE_RANGE_LABELS } from "@/lib/constants";
import type { StoreDto } from "../types";

/** 「カレー・〜1,000円・徒歩4分」の形にする。わからない項目は省く */
export function formatStoreMeta(
  store: Pick<StoreDto, "genre" | "priceRange" | "walkMinutes">,
): string {
  return [
    store.genre,
    store.priceRange ? PRICE_RANGE_LABELS[store.priceRange] : null,
    store.walkMinutes !== null ? `徒歩${store.walkMinutes}分` : null,
  ]
    .filter(Boolean)
    .join("・");
}
