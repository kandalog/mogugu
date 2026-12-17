import { describe, expect, it } from "vitest";
import type { KitchenCarWeekDto } from "@/backend/domain/kitchenCar";
import type { StoreDto } from "@/backend/domain/store";
import {
  googlePlaceIdOf,
  pointFromQuery,
  pointQuery,
  toSpotPoints,
  toStorePoints,
} from "./points";

const store = (id: number, lat: number | null): StoreDto => ({
  id,
  name: `店${id}`,
  googleMapUrl: "",
  placeId: null,
  genre: null,
  priceRange: null,
  walkMinutes: null,
  lat,
  lng: lat === null ? null : 139.7,
  photoUrl: null,
  comment: null,
  recommendReason: null,
  createdAt: "",
});

const week = (todayIndex: number | null): KitchenCarWeekDto => ({
  spots: [
    { id: "A", name: "広場", lat: 35.67, lng: 139.7 },
    { id: "B", name: "準備中", lat: null, lng: null },
  ],
  todayIndex,
  days: [
    {
      date: "2026-12-14",
      weekday: "月",
      isToday: todayIndex === 0,
      entries: {
        A: {
          menu: "タコライス",
          carName: "ワゴン",
          price: null,
          hours: null,
          photoUrl: null,
        },
        B: null,
      },
    },
  ],
});

describe("toStorePoints", () => {
  it("位置のない店はピンにしない", () => {
    expect(
      toStorePoints([store(1, 35.67), store(2, null)]).map((p) => p.id),
    ).toEqual(["store-1"]);
  });
});

describe("toSpotPoints", () => {
  it("位置のあるスポットだけをピンにし、名札に今日のメニューを出す", () => {
    const points = toSpotPoints(week(0));
    expect(points).toHaveLength(1);
    expect(points[0]).toMatchObject({ id: "spot-A", label: "A：タコライス" });
  });
  it("土日は「今日は出店なし」と出す", () => {
    expect(toSpotPoints(week(null))[0].label).toBe("A：今日は出店なし");
  });
  it("データがまだなければ空", () => {
    expect(toSpotPoints(undefined)).toEqual([]);
  });
});

describe("googlePlaceIdOf", () => {
  it("Place ID のある店だけ、その ID を返す", () => {
    const [withId] = toStorePoints([
      { ...store(1, 35.67), placeId: "ChIJabc" },
    ]);
    const [withoutId] = toStorePoints([store(2, 35.67)]);
    expect(googlePlaceIdOf(withId)).toBe("ChIJabc");
    expect(googlePlaceIdOf(withoutId)).toBeNull();
    expect(googlePlaceIdOf(null)).toBeNull();
  });

  it("キッチンカーのスポットは null", () => {
    const [spot] = toSpotPoints(week(0));
    expect(googlePlaceIdOf(spot)).toBeNull();
  });
});

describe("pointQuery", () => {
  it("店は store=ID、スポットは spot=ID、なしは空文字", () => {
    const [storePoint] = toStorePoints([store(3, 35.67)]);
    const [spot] = toSpotPoints(week(0));
    expect(pointQuery(storePoint)).toBe("store=3");
    expect(pointQuery(spot)).toBe("spot=A");
    expect(pointQuery(null)).toBe("");
  });
});

describe("pointFromQuery", () => {
  const stores = toStorePoints([store(1, 35.67), store(2, 35.68)]);
  const spots = toSpotPoints(week(0));
  it("?store= のお店、?spot= のスポットを返す", () => {
    expect(pointFromQuery(stores, spots, { store: "2", spot: null })?.id).toBe(
      "store-2",
    );
    expect(pointFromQuery(stores, spots, { store: null, spot: "A" })?.id).toBe(
      "spot-A",
    );
  });
  it("指定がない・見つからないときは null", () => {
    expect(
      pointFromQuery(stores, spots, { store: null, spot: null }),
    ).toBeNull();
    expect(
      pointFromQuery(stores, spots, { store: "999", spot: null }),
    ).toBeNull();
    expect(
      pointFromQuery(stores, spots, { store: "abc", spot: null }),
    ).toBeNull();
  });
});
