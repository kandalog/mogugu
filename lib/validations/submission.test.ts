import { describe, expect, it } from "vitest";
import { isGoogleMapUrl, submissionSchema } from "./submission";

describe("isGoogleMapUrl", () => {
  it.each([
    "https://maps.app.goo.gl/AbCdEf",
    "https://goo.gl/maps/xyz",
    "https://www.google.com/maps/place/xyz",
    "https://maps.google.com/?q=a",
    "https://www.google.co.jp/maps/place/xyz",
  ])("Googleマップの URL として受け付ける: %s", (url) => {
    expect(isGoogleMapUrl(url)).toBe(true);
  });

  it.each([
    "https://example.com/maps",
    "https://www.google.com/search?q=a",
    "https://goo.gl/abc",
    "javascript:alert(1)",
    "maps.app.goo.gl/abc",
  ])("それ以外は受け付けない: %s", (url) => {
    expect(isGoogleMapUrl(url)).toBe(false);
  });
});

describe("submissionSchema", () => {
  it("店名だけでも通る（ほかは任意）", () => {
    expect(submissionSchema.safeParse({ name: "店" }).success).toBe(true);
  });
  it("店名の前後の空白を取り除く", () => {
    expect(submissionSchema.parse({ name: "  店 " }).name).toBe("店");
  });
  it("店名が空白だけなら通らない", () => {
    expect(submissionSchema.safeParse({ name: "   " }).success).toBe(false);
  });
  it("知らないジャンルは通らない", () => {
    expect(
      submissionSchema.safeParse({ name: "店", genre: "ラーメン" }).success,
    ).toBe(false);
  });
  it("ニックネームは30文字まで", () => {
    expect(
      submissionSchema.safeParse({ name: "店", nickname: "あ".repeat(31) })
        .success,
    ).toBe(false);
  });
});
