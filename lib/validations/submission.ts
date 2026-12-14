import { z } from "zod";
import { PRICE_RANGES, SUBMISSION_GENRES } from "@/lib/constants";

const GOOGLE_MAP_HOSTS = [
  "maps.app.goo.gl",
  "goo.gl",
  "google.com",
  "www.google.com",
  "maps.google.com",
  "google.co.jp",
  "www.google.co.jp",
  "maps.google.co.jp",
];

/** Google マップの共有URLかどうか */
export function isGoogleMapUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    if (!GOOGLE_MAP_HOSTS.includes(url.hostname)) return false;
    if (url.hostname === "goo.gl") return url.pathname.startsWith("/maps");
    if (
      url.hostname.endsWith("google.com") ||
      url.hostname.endsWith("google.co.jp")
    ) {
      return (
        url.hostname.startsWith("maps.") || url.pathname.startsWith("/maps")
      );
    }
    return true;
  } catch {
    return false;
  }
}

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label}は${max}文字以内で入れてください`)
    .optional()
    .or(z.literal(""));

/** 「店を教える」フォームの入力。フロントとAPIの両方で同じ決まりを使う */
export const submissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "店名を入れてください")
    .max(100, "店名は100文字以内で入れてください"),
  googleMapUrl: z
    .string()
    .trim()
    .max(500, "URLが長すぎます")
    .refine((v) => v === "" || isGoogleMapUrl(v), {
      message: "Googleマップの「共有」からコピーしたURLを貼ってください",
    })
    .optional(),
  genre: z.enum(SUBMISSION_GENRES).nullable().optional(),
  priceRange: z.enum(PRICE_RANGES).nullable().optional(),
  comment: optionalText(500, "ひとこと"),
  nickname: optionalText(30, "ニックネーム"),
  /** ボット対策のおとり欄。人には見えないので、入っていたら送らずに捨てる */
  website: z.string().max(500).optional(),
});

export type SubmissionInput = z.input<typeof submissionSchema>;
export type SubmissionValues = z.output<typeof submissionSchema>;
