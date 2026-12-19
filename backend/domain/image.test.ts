import { describe, expect, it } from "vitest";
import {
  buildImageUrl,
  isSafeImageKey,
  LOCAL_IMAGE_BASE_URL,
  readImageBaseUrl,
  safeImageUrl,
  servableContentType,
} from "./image";

describe("isSafeImageKey", () => {
  it("ふつうのキーは受け付ける", () => {
    expect(isSafeImageKey("stores/1.jpg")).toBe(true);
    expect(isSafeImageKey("stores/tamago-kitchen_2.webp")).toBe(true);
    expect(isSafeImageKey("a.png")).toBe(true);
  });
  it("上の階層・空の区切り・記号で始まる名前は受け付けない", () => {
    expect(isSafeImageKey("../secret")).toBe(false);
    expect(isSafeImageKey("stores/../x.jpg")).toBe(false);
    expect(isSafeImageKey("stores//1.jpg")).toBe(false);
    expect(isSafeImageKey("/stores/1.jpg")).toBe(false);
    expect(isSafeImageKey("stores/.hidden")).toBe(false);
    expect(isSafeImageKey("stores/a b.jpg")).toBe(false);
    expect(isSafeImageKey("")).toBe(false);
    expect(isSafeImageKey("a".repeat(201))).toBe(false);
  });
});

describe("readImageBaseUrl", () => {
  it("IMAGE_BASE_URL があれば使う（最後の / は取る）", () => {
    expect(
      readImageBaseUrl({
        IMAGE_BASE_URL: "https://photos.example.com/",
        NODE_ENV: "production",
      }),
    ).toBe("https://photos.example.com");
  });
  it("前後の空白を取り、このサイトの中のパスも先頭に使える", () => {
    expect(readImageBaseUrl({ IMAGE_BASE_URL: "  /photos/  " })).toBe(
      "/photos",
    );
  });
  it("本番以外で未設定なら、自前の API を使う", () => {
    expect(readImageBaseUrl({ NODE_ENV: "development" })).toBe(
      LOCAL_IMAGE_BASE_URL,
    );
  });
  it("本番で未設定なら null（写真を出さない）", () => {
    expect(readImageBaseUrl({ NODE_ENV: "production" })).toBeNull();
  });
  it("https 以外の URL や、ほかのサイトを指すパスは使わない", () => {
    for (const IMAGE_BASE_URL of [
      "http://photos.example.com",
      "javascript:alert(1)",
      "//evil.example.com",
    ]) {
      expect(
        readImageBaseUrl({ IMAGE_BASE_URL, NODE_ENV: "production" }),
      ).toBeNull();
    }
  });
});

describe("buildImageUrl", () => {
  it("先頭とキーをつなぐ", () => {
    expect(buildImageUrl("stores/1.jpg", "/api/photos")).toBe(
      "/api/photos/stores/1.jpg",
    );
  });
  it("https の先頭ともつなぐ", () => {
    expect(buildImageUrl("stores/1.jpg", "https://photos.example.com")).toBe(
      "https://photos.example.com/stores/1.jpg",
    );
  });
  it("キーがない・おかしい・先頭がないときは null", () => {
    expect(buildImageUrl(null, "/api/photos")).toBeNull();
    expect(buildImageUrl("../x.jpg", "/api/photos")).toBeNull();
    expect(buildImageUrl("stores/1.jpg", null)).toBeNull();
  });
});

describe("servableContentType", () => {
  it("決まった画像だけ、そのままの種類で返す", () => {
    expect(servableContentType("image/jpeg")).toBe("image/jpeg");
    expect(servableContentType("IMAGE/PNG; charset=binary")).toBe("image/png");
    expect(servableContentType("image/svg+xml")).toBe(
      "application/octet-stream",
    );
    expect(servableContentType("text/html")).toBe("application/octet-stream");
    expect(servableContentType(null)).toBe("application/octet-stream");
  });
});

describe("safeImageUrl", () => {
  it("http(s) 以外は出さない", () => {
    expect(safeImageUrl("javascript:alert(1)")).toBeNull();
    expect(safeImageUrl("not a url")).toBeNull();
    expect(safeImageUrl(null)).toBeNull();
    expect(safeImageUrl("https://example.com/a.jpg")).toBe(
      "https://example.com/a.jpg",
    );
  });
});
