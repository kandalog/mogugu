import { PRICE_RANGE_LABELS } from "@/lib/constants";
import type { SubmissionValues } from "@/lib/validations/submission";

/** Googleフォームへの送り先と、各項目の entry ID */
export type GoogleFormConfig = {
  actionUrl: string;
  entries: {
    name: string;
    googleMapUrl: string;
    genre: string;
    priceRange: string;
    comment: string;
    nickname: string;
  };
};

export interface SubmissionGatewayPort {
  send(values: SubmissionValues): Promise<void>;
}

/** 環境変数から Googleフォームの設定を読む。どれか欠けていれば null */
export function readGoogleFormConfig(
  env: Record<string, string | undefined>,
): GoogleFormConfig | null {
  const actionUrl = env.GOOGLE_FORM_ACTION_URL;
  const entries = {
    name: env.GOOGLE_FORM_ENTRY_NAME,
    googleMapUrl: env.GOOGLE_FORM_ENTRY_MAP_URL,
    genre: env.GOOGLE_FORM_ENTRY_GENRE,
    priceRange: env.GOOGLE_FORM_ENTRY_PRICE,
    comment: env.GOOGLE_FORM_ENTRY_COMMENT,
    nickname: env.GOOGLE_FORM_ENTRY_NICKNAME,
  };
  if (!actionUrl || Object.values(entries).some((v) => !v)) return null;
  return { actionUrl, entries: entries as GoogleFormConfig["entries"] };
}

/** Googleフォームの formResponse に送る本文を作る */
export function buildGoogleFormBody(
  config: GoogleFormConfig,
  values: SubmissionValues,
): URLSearchParams {
  const body = new URLSearchParams();
  body.set(config.entries.name, values.name);
  body.set(config.entries.googleMapUrl, values.googleMapUrl ?? "");
  body.set(config.entries.genre, values.genre ?? "");
  body.set(
    config.entries.priceRange,
    values.priceRange ? PRICE_RANGE_LABELS[values.priceRange] : "",
  );
  body.set(config.entries.comment, values.comment ?? "");
  body.set(config.entries.nickname, values.nickname ?? "");
  return body;
}
