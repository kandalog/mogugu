import { atom } from "jotai";
import type { GachaGenre } from "@/lib/constants";

/** ガチャで選んだジャンル。何も選ばなければ全部が対象 */
export const gachaGenresAtom = atom<GachaGenre[]>([]);
