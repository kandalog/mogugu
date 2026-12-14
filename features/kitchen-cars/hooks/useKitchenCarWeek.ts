import useSWR from "swr";
import type { KitchenCarWeekDto } from "../types";

/** 「今日」が日付をまたいで古くならないよう、この間隔で取り直す */
const REFRESH_INTERVAL_MS = 15 * 60 * 1000;

/** 今週（月〜金）のキッチンカーの予定 */
export function useKitchenCarWeek() {
  return useSWR<KitchenCarWeekDto>("/api/kitchen-cars", {
    revalidateOnFocus: true,
    refreshInterval: REFRESH_INTERVAL_MS,
  });
}
