import type { KitchenCarSpotId } from "@/lib/constants";
import { KITCHEN_CAR_SPOT_IDS } from "@/lib/constants";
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

/** キッチンカーが来る場所 */
export type KitchenCarSpot = {
  id: KitchenCarSpotId;
  name: string;
  lat: number;
  lng: number;
};

/** 1台のキッチンカーの出店内容 */
export type KitchenCarEntry = {
  menu: string;
  carName: string;
  price: string | null;
  hours: string | null;
  photoUrl: string | null;
};

/** ある日・ある場所の出店 */
export type KitchenCarSchedule = KitchenCarEntry & {
  /** YYYY-MM-DD（日本時間） */
  date: string;
  spotId: KitchenCarSpotId;
};

/** 曜日（1:月〜5:金）ごとの、場所ごとの出店。来ない曜日・場所は書かない */
export type KitchenCarWeeklyPlan = Record<
  1 | 2 | 3 | 4 | 5,
  Partial<Record<KitchenCarSpotId, KitchenCarEntry>>
>;

/** いつもの曜日でも来ない日（祝日や休み）。spotId を省くと、その日はどの場所にも来ない */
export type KitchenCarClosedDay = {
  date: string;
  spotId?: KitchenCarSpotId;
  /** メモ（例：元日） */
  reason?: string;
};

export interface KitchenCarRepositoryPort {
  findSpots(): Promise<KitchenCarSpot[]>;
  findSchedulesBetween(from: string, to: string): Promise<KitchenCarSchedule[]>;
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

/**
 * 曜日ごとの出店を、from〜to（YYYY-MM-DD、両端を含む）の日付ごとに並べる。
 * 土日と、休みの日に入っている日・場所は入れない
 */
export function expandWeeklyPlan(
  plan: KitchenCarWeeklyPlan,
  closedDays: readonly KitchenCarClosedDay[],
  from: string,
  to: string,
): KitchenCarSchedule[] {
  const schedules: KitchenCarSchedule[] = [];
  const end = Date.parse(`${to}T00:00:00Z`);
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= end; t += DAY_MS) {
    const day = new Date(t).getUTCDay();
    if (day < 1 || day > 5) continue;
    const date = toIsoDate(new Date(t));
    const entries = plan[day as keyof KitchenCarWeeklyPlan];
    for (const spotId of KITCHEN_CAR_SPOT_IDS) {
      const entry = entries[spotId];
      if (!entry) continue;
      const closed = closedDays.some(
        (c) =>
          c.date === date && (c.spotId === undefined || c.spotId === spotId),
      );
      if (!closed) schedules.push({ ...entry, date, spotId });
    }
  }
  return schedules;
}

export function toEntryDto(schedule: KitchenCarSchedule): KitchenCarEntryDto {
  return {
    menu: schedule.menu,
    carName: schedule.carName,
    price: schedule.price,
    hours: schedule.hours,
    photoUrl: safePhotoUrl(schedule.photoUrl),
  };
}

/** 場所の情報がないときに使う仮の表記 */
const fallbackSpot = (id: KitchenCarSpotId): KitchenCarSpotDto => ({
  id,
  name: "場所は準備中",
  lat: null,
  lng: null,
});

export function buildWeek(
  now: Date,
  spots: KitchenCarSpot[],
  schedules: KitchenCarSchedule[],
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
    for (const schedule of schedules) {
      if (schedule.date === date)
        entries[schedule.spotId] = toEntryDto(schedule);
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
