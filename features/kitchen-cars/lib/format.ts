import type { KitchenCarDayDto } from "../types";

/** 「今日（月）」「火曜日」の形にする */
export function formatDayName(
  day: Pick<KitchenCarDayDto, "weekday" | "isToday">,
): string {
  return day.isToday ? `今日（${day.weekday}）` : `${day.weekday}曜日`;
}

/** 選んだ曜日の初期値。今日が平日なら今日、土日なら月曜 */
export function initialDayIndex(todayIndex: number | null): number {
  return todayIndex ?? 0;
}
