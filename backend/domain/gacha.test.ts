import { describe, expect, it } from "vitest";
import {
  filterCandidates,
  kitchenCarCandidate,
  pickRandom,
  storeCandidate,
} from "./gacha";
import type { StoreDto } from "./store";

const store = (id: number, genre: StoreDto["genre"]): StoreDto => ({
  id,
  name: `店${id}`,
  googleMapUrl: "https://maps.app.goo.gl/x",
  genre,
  priceRange: null,
  walkMinutes: null,
  servesLunch: true,
  servesDinner: true,
  lat: null,
  lng: null,
  photoUrl: null,
  comment: null,
  recommendReason: null,
  createdAt: "2026-12-01T00:00:00.000Z",
});
const car = kitchenCarCandidate("A", {
  menu: "タコライス",
  carName: "ワゴン",
  price: null,
  hours: null,
  photoUrl: null,
});
const all = [
  storeCandidate(store(1, "カレー")),
  storeCandidate(store(2, "麺")),
  storeCandidate(store(3, null)),
  car,
];

describe("filterCandidates", () => {
  it("ジャンルを選ばなければ全部が対象", () => {
    expect(filterCandidates(all, [])).toHaveLength(4);
  });
  it("選んだジャンルの店だけにする（複数選べる）", () => {
    expect(filterCandidates(all, ["カレー", "麺"]).map((c) => c.id)).toEqual([
      "store-1",
      "store-2",
    ]);
  });
  it("キッチンカーを選ぶと今日のキッチンカーが入る", () => {
    expect(filterCandidates(all, ["キッチンカー"]).map((c) => c.id)).toEqual([
      "kitchen-car-A",
    ]);
  });
});

describe("pickRandom", () => {
  it("候補がなければ null", () => {
    expect(pickRandom([], null)).toBeNull();
  });
  it("直前の結果は、候補が2件以上あれば外す", () => {
    const two = all.slice(0, 2);
    for (const r of [0, 0.5, 0.99]) {
      expect(pickRandom(two, "store-1", () => r)?.id).toBe("store-2");
    }
  });
  it("候補が1件だけなら、直前と同じでもそれを返す", () => {
    expect(pickRandom([car], "kitchen-car-A")?.id).toBe("kitchen-car-A");
  });
  it("乱数が1に近くても範囲外を選ばない", () => {
    expect(pickRandom(all, null, () => 0.9999999)?.id).toBe("kitchen-car-A");
  });
});
