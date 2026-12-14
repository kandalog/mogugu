import useSWR from "swr";
import type { KitchenCarWeekDto } from "../types";

/** 今週（月〜金）のキッチンカーの予定 */
export function useKitchenCarWeek() {
  return useSWR<KitchenCarWeekDto>("/api/kitchen-cars");
}
