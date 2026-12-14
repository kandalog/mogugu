import type { KitchenCarDayDto } from "../types";

/**
 * 「今日（月）」「火曜日」の形にする。
 * 土日に開いたときは来週の予定を出しているので「来週の月曜日」とする。
 */
export function formatDayName(
  day: Pick<KitchenCarDayDto, "weekday" | "isToday">,
  isNextWeek = false,
): string {
  if (day.isToday) return `今日（${day.weekday}）`;
  return `${isNextWeek ? "来週の" : ""}${day.weekday}曜日`;
}

/** 選んだ曜日の初期値。今日が平日なら今日、土日なら月曜 */
export function initialDayIndex(todayIndex: number | null): number {
  return todayIndex ?? 0;
}
