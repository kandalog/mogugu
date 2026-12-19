import { describe, expect, it } from "vitest";
import type { StoreRow } from "@/lib/schema";
import { buildGoogleMapUrl, toStoreDto } from "./store";

const row: StoreRow = {
  id: 1,
  name: "かどのカレー店",
  googleMapUrl: null,
  placeId: null,
  genre: "弁当",
  priceRange: "under_1000",
  comment: "辛い",
  nickname: "もぐ太",
  walkMinutes: 4,
  lat: 35.67,
  lng: 139.7,
  imageKey: "stores/1.jpg",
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

describe("toStoreDto", () => {
  it("ニックネームは返さない", () => {
    expect(toStoreDto(row, null)).not.toHaveProperty("nickname");
  });
  it("知らないジャンルや価格帯は null にする", () => {
    const dto = toStoreDto(
      { ...row, genre: "ラーメン", priceRange: "cheap" },
      null,
    );
    expect(dto.genre).toBeNull();
    expect(dto.priceRange).toBeNull();
  });
  it("Place ID をそのまま返す（未登録は null）", () => {
    expect(toStoreDto(row, null).placeId).toBeNull();
    expect(toStoreDto({ ...row, placeId: "ChIJabc" }, null).placeId).toBe(
      "ChIJabc",
    );
  });
  it("写真の URL を、R2 のキーと環境ごとの先頭から作る", () => {
    expect(toStoreDto(row, "/api/photos").photoUrl).toBe(
      "/api/photos/stores/1.jpg",
    );
    expect(toStoreDto(row, "https://photos.example.com").photoUrl).toBe(
      "https://photos.example.com/stores/1.jpg",
    );
  });
  it("写真のキーがない、または先頭がないときは写真なし", () => {
    expect(
      toStoreDto({ ...row, imageKey: null }, "/api/photos").photoUrl,
    ).toBeNull();
    expect(toStoreDto(row, null).photoUrl).toBeNull();
  });
  it("登録日時をISO文字列にする", () => {
    expect(toStoreDto(row, null).createdAt).toBe("2026-12-01T00:00:00.000Z");
  });
});
