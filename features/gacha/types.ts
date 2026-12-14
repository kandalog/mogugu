import type { GachaCandidate, GachaResultDto } from "@/backend/domain/gacha";

export type { GachaCandidate, GachaResultDto };

export type GachaResponse = { result: GachaResultDto };

export type DrawGachaArgs = { genres: string[]; excludeId: string | null };

/** 結果カードに出す内容（写真は出さない） */
export type GachaResultView = {
  name: string;
  meta: string;
  comment: string;
  href: string;
  linkLabel: string;
  external: boolean;
};
