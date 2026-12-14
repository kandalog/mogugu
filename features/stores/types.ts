import type { StoreDto } from "@/backend/domain/store";
import type { Genre } from "@/lib/constants";

export type { StoreDto };

export type StoresResponse = {
  stores: StoreDto[];
};

export type MealTime = "lunch" | "dinner";

/** 一覧の絞り込み条件 */
export type StoreFilter = {
  time: MealTime;
  genre: Genre | "すべて";
  /** 〜1,000円 */
  cheap: boolean;
  /** 徒歩5分以内 */
  near: boolean;
};

export type StoreCardProps = {
  store: StoreDto;
};

export type StorePhotoProps = {
  src: string | null;
  alt: string;
  /** "wide"：カードの上に横長で出す／"square"：マップの詳細で左に小さく出す */
  variant?: "wide" | "square";
  className?: string;
};

export type ConditionChipProps = {
  label: string;
  on: boolean;
  onClick: () => void;
};
