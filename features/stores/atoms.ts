import { atom } from "jotai";
import type { StoreFilter } from "./types";

export const DEFAULT_STORE_FILTER: StoreFilter = {
  time: "lunch",
  genre: "すべて",
  cheap: false,
  near: false,
};

/** 一覧の絞り込み。ほかの画面に行って戻っても条件を保つ */
export const storeFilterAtom = atom<StoreFilter>(DEFAULT_STORE_FILTER);
