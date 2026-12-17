import { describe, expect, it } from "vitest";
import type { StoreRow } from "@/lib/schema";
import { buildGoogleMapUrl, safePhotoUrl, toStoreDto } from "./store";

const row: StoreRow = {
  id: 1,
  name: "かどのカレー店",
  googleMapUrl: null,
  placeId: null,
  genre: "カレー",
  priceRange: "under_1000",
  comment: "辛い",
  nickname: "もぐ太",
  walkMinutes: 4,
  lat: 35.67,
  lng: 139.7,
  photoUrl: "https://example.com/a.jpg",
  isRecommended: false,
  recommendReason: null,
  recommendOrder: null,
  createdAt: new Date("2026-12-01T00:00:00Z"),
};

describe("buildGoogleMapUrl", () => {
  it("URLがあればそのまま使う", () => {
    expect(
      buildGoogleMapUrl({
        ...row,
        googleMapUrl: "https://maps.app.goo.gl/abc",
      }),
    ).toBe("https://maps.app.goo.gl/abc");
  });
  it("Googleマップ以外のURLは使わない", () => {
    expect(
      buildGoogleMapUrl({
        ...row,
        googleMapUrl: "https://evil.example.com/maps",
      }),
    ).toContain("https://www.google.com/maps/search/");
  });
  it("URLがなければ店名で検索するURLを作る", () => {
    expect(buildGoogleMapUrl(row)).toBe(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("かどのカレー店 原宿")}`,
    );
  });
});

describe("safePhotoUrl", () => {
  it("http(s) 以外は出さない", () => {
    expect(safePhotoUrl("javascript:alert(1)")).toBeNull();
    expect(safePhotoUrl("not a url")).toBeNull();
    expect(safePhotoUrl(null)).toBeNull();
    expect(safePhotoUrl("https://example.com/a.jpg")).toBe(
      "https://example.com/a.jpg",
    );
  });
});

describe("toStoreDto", () => {
  it("ニックネームは返さない", () => {
    expect(toStoreDto(row)).not.toHaveProperty("nickname");
  });
  it("知らないジャンルや価格帯は null にする", () => {
    const dto = toStoreDto({ ...row, genre: "ラーメン", priceRange: "cheap" });
    expect(dto.genre).toBeNull();
    expect(dto.priceRange).toBeNull();
  });
  it("Place ID をそのまま返す（未登録は null）", () => {
    expect(toStoreDto(row).placeId).toBeNull();
    expect(toStoreDto({ ...row, placeId: "ChIJabc" }).placeId).toBe("ChIJabc");
  });
  it("登録日時をISO文字列にする", () => {
    expect(toStoreDto(row).createdAt).toBe("2026-12-01T00:00:00.000Z");
  });
});
