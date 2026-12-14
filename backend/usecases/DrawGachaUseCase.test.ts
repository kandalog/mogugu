import { describe, expect, it } from "vitest";
import type { KitchenCarRepositoryPort } from "@/backend/domain/kitchenCar";
import type { StoreRepositoryPort } from "@/backend/domain/store";
import type { StoreRow } from "@/lib/schema";
import { DrawGachaUseCase } from "./DrawGachaUseCase";

const storeRow = (id: number, genre: string): StoreRow => ({
  id,
  name: `店${id}`,
  googleMapUrl: null,
  genre,
  priceRange: null,
  comment: null,
  nickname: null,
  walkMinutes: null,
  servesLunch: true,
  servesDinner: true,
  lat: null,
  lng: null,
  photoUrl: null,
  isRecommended: false,
  recommendReason: null,
  recommendOrder: null,
  createdAt: new Date(0),
});

const stores: StoreRepositoryPort = {
  findAll: async () => [
    storeRow(1, "カレー"),
    storeRow(2, "麺"),
    { ...storeRow(3, "麺"), servesLunch: false },
  ],
  findRecommended: async () => [],
};

const calls: [string, string][] = [];
const kitchenCars: KitchenCarRepositoryPort = {
  findSpots: async () => [],
  findSchedulesBetween: async (from, to) => {
    calls.push([from, to]);
    return [
      {
        id: 1,
        date: from,
        spotId: "B",
        menu: "ガパオ",
        carName: "屋台",
        price: null,
        hours: null,
        photoUrl: null,
      },
    ];
  },
};

describe("DrawGachaUseCase", () => {
  const usecase = new DrawGachaUseCase(stores, kitchenCars);

  it("平日は今日のキッチンカーも候補に入る", async () => {
    const result = await usecase.execute({
      genres: ["キッチンカー"],
      excludeId: null,
      now: new Date("2026-12-15T12:00:00+09:00"),
    });
    expect(result).toMatchObject({ kind: "kitchenCar", spotId: "B" });
    expect(calls.at(-1)).toEqual(["2026-12-15", "2026-12-15"]);
  });

  it("土日はキッチンカーを候補に入れない", async () => {
    const result = await usecase.execute({
      genres: ["キッチンカー"],
      excludeId: null,
      now: new Date("2026-12-19T12:00:00+09:00"),
    });
    expect(result).toBeNull();
  });

  it("ディナーだけの店は候補に入れない", async () => {
    for (const r of [0, 0.5, 0.99]) {
      const result = await usecase.execute({
        genres: ["麺"],
        excludeId: null,
        now: new Date("2026-12-19T12:00:00+09:00"),
        random: () => r,
      });
      expect(result).toMatchObject({ id: "store-2" });
    }
  });

  it("ジャンルで絞った店から選ぶ", async () => {
    const result = await usecase.execute({
      genres: ["麺"],
      excludeId: null,
      now: new Date("2026-12-19T12:00:00+09:00"),
      random: () => 0,
    });
    expect(result).toMatchObject({ kind: "store", id: "store-2" });
  });
});
