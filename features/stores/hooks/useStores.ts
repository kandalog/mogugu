import useSWR from "swr";
import type { StoresResponse } from "../types";

/** 承認済みの店（新着順） */
export function useStores() {
  return useSWR<StoresResponse>("/api/stores");
}

/** おすすめの3軒 */
export function useRecommendedStores() {
  return useSWR<StoresResponse>("/api/stores/recommended");
}
