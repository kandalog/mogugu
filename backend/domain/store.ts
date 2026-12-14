import {
  GENRES,
  PRICE_RANGES,
  type Genre,
  type PriceRange,
} from "@/lib/constants";
import type { StoreRow } from "@/lib/schema";
import { isGoogleMapUrl } from "@/lib/validations/submission";

/** APIが返す店の情報。ニックネームは表示するか未決のため返さない */
export type StoreDto = {
  id: number;
  name: string;
  googleMapUrl: string;
  genre: Genre | null;
  priceRange: PriceRange | null;
  walkMinutes: number | null;
  servesLunch: boolean;
  servesDinner: boolean;
  lat: number | null;
  lng: number | null;
  photoUrl: string | null;
  comment: string | null;
  /** おすすめ画面でだけ使う */
  recommendReason: string | null;
  createdAt: string;
};

export interface StoreRepositoryPort {
  /** 承認済みの店を新着順で返す */
  findAll(): Promise<StoreRow[]>;
  /** 管理者が選んだおすすめの店を、並び順どおりに最大 limit 件返す */
  findRecommended(limit: number): Promise<StoreRow[]>;
}

const isGenre = (v: string | null): v is Genre =>
  v !== null && (GENRES as readonly string[]).includes(v);
const isPriceRange = (v: string | null): v is PriceRange =>
  v !== null && (PRICE_RANGES as readonly string[]).includes(v);

/** GoogleマップのURLがない店でも「マップで開く」が使えるように、検索URLを作る */
export function buildGoogleMapUrl(
  row: Pick<StoreRow, "name" | "googleMapUrl" | "lat" | "lng">,
): string {
  // Googleマップ以外のURLが入っていたら使わず、検索URLにする
  if (row.googleMapUrl && isGoogleMapUrl(row.googleMapUrl))
    return row.googleMapUrl;
  const query = `${row.name} 原宿`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** 画面に出してよい写真のURLか（http/https のみ） */
export function safePhotoUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function toStoreDto(row: StoreRow): StoreDto {
  return {
    id: row.id,
    name: row.name,
    googleMapUrl: buildGoogleMapUrl(row),
    genre: isGenre(row.genre) ? row.genre : null,
    priceRange: isPriceRange(row.priceRange) ? row.priceRange : null,
    walkMinutes: row.walkMinutes,
    servesLunch: row.servesLunch,
    servesDinner: row.servesDinner,
    lat: row.lat,
    lng: row.lng,
    photoUrl: safePhotoUrl(row.photoUrl),
    comment: row.comment,
    recommendReason: row.recommendReason,
    createdAt: row.createdAt.toISOString(),
  };
}
