/**
 * フロントエンドとバックエンドで共有する定数。
 * ジャンルと価格帯の選択肢は要件書で「仮」とされているため、ここだけを直せば全画面に反映される。
 */

/** 今は細かく分けず「弁当」だけ。ほかのお店はジャンルなし（null）。増やすときはここに足す */
export const GENRES = ["弁当"] as const;
export type Genre = (typeof GENRES)[number];

/** 投稿フォームでだけ選べる「そのほか」を含むジャンル */
export const SUBMISSION_GENRES = [...GENRES, "そのほか"] as const;
export type SubmissionGenre = (typeof SUBMISSION_GENRES)[number];

export const PRICE_RANGES = ["under_1000", "1000_2000", "over_2000"] as const;
export type PriceRange = (typeof PRICE_RANGES)[number];

export const PRICE_RANGE_LABELS: Record<PriceRange, string> = {
  under_1000: "〜1,000円",
  "1000_2000": "1,000〜2,000円",
  over_2000: "2,000円〜",
};

/** ガチャで選べるジャンル（キッチンカーを含む） */
export const KITCHEN_CAR_GENRE = "キッチンカー" as const;
export const GACHA_GENRES = [...GENRES, KITCHEN_CAR_GENRE] as const;
export type GachaGenre = (typeof GACHA_GENRES)[number];

export const KITCHEN_CAR_SPOT_IDS = ["A", "B"] as const;
export type KitchenCarSpotId = (typeof KITCHEN_CAR_SPOT_IDS)[number];

/** 「徒歩5分以内」の絞り込みに使う分数 */
export const NEAR_WALK_MINUTES = 5;

/** 原宿オフィス（原宿ソフィアビル、神宮前6-10-11）の位置。地図の中心とオフィスの名札に使う */
export const OFFICE_LOCATION = { lat: 35.667499, lng: 139.705015 } as const;

export const APP_NAME = "もぐぐ【原宿】";
