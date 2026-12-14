import { describe, expect, it } from "vitest";
import { DEFAULT_STORE_FILTER } from "../atoms";
import type { StoreDto } from "../types";
import { filterStores } from "./filterStores";
import { formatStoreMeta } from "./format";

const base: StoreDto = {
  id: 0,
  name: "",
  googleMapUrl: "",
  genre: "カレー",
  priceRange: "under_1000",
  walkMinutes: 4,
  servesLunch: true,
  servesDinner: true,
  lat: null,
  lng: null,
  photoUrl: null,
  comment: null,
  recommendReason: null,
  createdAt: "",
};
const s = (id: number, patch: Partial<StoreDto>): StoreDto => ({
  ...base,
  id,
  ...patch,
});
const stores = [
  s(1, {}),
  s(2, { genre: "麺", priceRange: "1000_1500", walkMinutes: 8 }),
  s(3, { walkMinutes: null }),
];
const ids = (list: StoreDto[]) => list.map((x) => x.id);

describe("filterStores", () => {
  it("初期状態はすべての店を新着順のまま返す", () => {
    expect(ids(filterStores(stores, DEFAULT_STORE_FILTER))).toEqual([1, 2, 3]);
  });
  it("ジャンル", () => {
    expect(
      ids(filterStores(stores, { ...DEFAULT_STORE_FILTER, genre: "麺" })),
    ).toEqual([2]);
  });
  it("〜1,000円", () => {
    expect(
      ids(filterStores(stores, { ...DEFAULT_STORE_FILTER, cheap: true })),
    ).toEqual([1, 3]);
  });
  it("徒歩5分以内（分数が不明な店は除く）", () => {
    expect(
      ids(filterStores(stores, { ...DEFAULT_STORE_FILTER, near: true })),
    ).toEqual([1]);
  });
});

describe("formatStoreMeta", () => {
  it("ジャンル・価格帯・徒歩をつなげる", () => {
    expect(formatStoreMeta(base)).toBe("カレー・〜1,000円・徒歩4分");
  });
  it("わからない項目は省く", () => {
    expect(
      formatStoreMeta({
        genre: null,
        priceRange: "over_1500",
        walkMinutes: null,
      }),
    ).toBe("1,500円〜");
  });
});
