import type { MetadataRoute } from "next";

// 検索エンジンに載せない（要件：noindex）。
// クロールを禁止すると noindex を読んでもらえないため、クロールは許可して
// ページ側の noindex（meta と X-Robots-Tag）で載らないようにする。
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
