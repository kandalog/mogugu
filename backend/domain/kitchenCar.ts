import type { KitchenCarSpotId } from "@/lib/constants";
import { KITCHEN_CAR_SPOT_IDS } from "@/lib/constants";
import type { KitchenCarScheduleRow, KitchenCarSpotRow } from "@/lib/schema";
import { safePhotoUrl } from "./store";

export const WEEKDAY_LABELS = ["月", "火", "水", "木", "金"] as const;
export type WeekdayLabel = (typeof WEEKDAY_LABELS)[number];

export type KitchenCarEntryDto = {
  menu: string;
  carName: string;
  price: string | null;
  hours: string | null;
  photoUrl: string | null;
};

export type KitchenCarSpotDto = {
  id: KitchenCarSpotId;
  name: string;
  lat: number | null;
  lng: number | null;
};

export type KitchenCarDayDto = {
  date: string;
  weekday: WeekdayLabel;
  isToday: boolean;
  entries: Record<KitchenCarSpotId, KitchenCarEntryDto | null>;
};

export type KitchenCarWeekDto = {
  spots: KitchenCarSpotDto[];
  days: KitchenCarDayDto[];
  /** 今日が平日なら days の中の位置。土日は null（翌週の予定を出す） */
  todayIndex: number | null;
};

export interface KitchenCarRepositoryPort {
  findSpots(): Promise<KitchenCarSpotRow[]>;
  findSchedulesBetween(
    from: string,
    to: string,
  ): Promise<KitchenCarScheduleRow[]>;
}

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const toIsoDate = (d: Date) => d.toISOString().slice(0, 10);

/**
 * 日本時間で見た「今週の月〜金」の日付を返す。
 * 土日に開いたときは、次に来る週の月〜金を返す。
 */
export function getBusinessWeek(now: Date): {
  dates: string[];
  todayIndex: number | null;
} {
  const jst = new Date(now.getTime() + JST_OFFSET_MS);
  const day = jst.getUTCDay(); // 0:日 〜 6:土
  const jstMidnight = Date.UTC(
    jst.getUTCFullYear(),
    jst.getUTCMonth(),
    jst.getUTCDate(),
  );
  let mondayOffset: number;
  if (day === 0) mondayOffset = 1;
  else if (day === 6) mondayOffset = 2;
  else mondayOffset = -(day - 1);
  const monday = jstMidnight + mondayOffset * DAY_MS;
  const dates = WEEKDAY_LABELS.map((_, i) =>
    toIsoDate(new Date(monday + i * DAY_MS)),
  );
  const todayIndex = day >= 1 && day <= 5 ? day - 1 : null;
  return { dates, todayIndex };
}

const isSpotId = (v: string): v is KitchenCarSpotId =>
  (KITCHEN_CAR_SPOT_IDS as readonly string[]).includes(v);

export function toEntryDto(row: KitchenCarScheduleRow): KitchenCarEntryDto {
  return {
    menu: row.menu,
    carName: row.carName,
    price: row.price,
    hours: row.hours,
    photoUrl: safePhotoUrl(row.photoUrl),
  };
}

/** 場所の情報がDBにないときに使う仮の表記 */
const fallbackSpot = (id: KitchenCarSpotId): KitchenCarSpotDto => ({
  id,
  name: "場所は準備中",
  lat: null,
  lng: null,
});

export function buildWeek(
  now: Date,
  spots: KitchenCarSpotRow[],
  schedules: KitchenCarScheduleRow[],
): KitchenCarWeekDto {
  const { dates, todayIndex } = getBusinessWeek(now);
  const spotDtos = KITCHEN_CAR_SPOT_IDS.map((id) => {
    const row = spots.find((s) => s.id === id);
    return row
      ? { id, name: row.name, lat: row.lat, lng: row.lng }
      : fallbackSpot(id);
  });
  const days = dates.map((date, i) => {
    const entries = { A: null, B: null } as KitchenCarDayDto["entries"];
    for (const row of schedules) {
      if (row.date === date && isSpotId(row.spotId))
        entries[row.spotId] = toEntryDto(row);
    }
    return {
      date,
      weekday: WEEKDAY_LABELS[i],
      isToday: i === todayIndex,
      entries,
    };
  });
  return { spots: spotDtos, days, todayIndex };
}
