/**
 * 写真（R2 に置いた画像）のドメイン。
 * DB には URL ではなく R2 のキー（例：stores/1.jpg）を持ち、画面に渡す URL は環境ごとに組み立てる。
 * - ローカル：自前の API（/api/photos/<キー>）が R2 から読んで返す
 * - 本番：R2 をカスタムドメインで公開し、その URL を直接使う（IMAGE_BASE_URL）
 */

/** ローカル（本番以外）で使う、写真の API の場所 */
export const LOCAL_IMAGE_BASE_URL = "/api/photos";

/** キーの長さの上限（R2 の上限より十分短く、ふつうのキーには足りる長さ） */
const MAX_KEY_LENGTH = 200;

/** キーの1区切り：英数字で始まり、英数字と . _ - だけ */
const KEY_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * 写真のキーとして受け付けてよいか。
 * 「/」で区切った各部分が英数字で始まる名前で、「..」などで上の階層をさせないもの
 */
export function isSafeImageKey(key: string): boolean {
  if (key.length === 0 || key.length > MAX_KEY_LENGTH) return false;
  return key.split("/").every((segment) => KEY_SEGMENT.test(segment));
}

/**
 * 写真の URL の先頭を決める。
 * IMAGE_BASE_URL があればそれ（本番の R2 の公開 URL）、なければ本番以外は自前の API。
 * 本番で未設定なら null（写真を出さない。止めてある API を指して画像が壊れるのを防ぐ）
 */
export function readImageBaseUrl(
  env: Record<string, string | undefined>,
): string | null {
  const base = env.IMAGE_BASE_URL?.trim();
  if (base && isAllowedBaseUrl(base)) return base.replace(/\/+$/, "");
  return env.NODE_ENV === "production" ? null : LOCAL_IMAGE_BASE_URL;
}

/** 先頭として使ってよいか：https の URL か、このサイトの中のパス（/ で始まる） */
function isAllowedBaseUrl(base: string): boolean {
  if (base.startsWith("/")) return !base.startsWith("//");
  try {
    return new URL(base).protocol === "https:";
  } catch {
    return false;
  }
}

/** キーと先頭から写真の URL を作る。キーがない・おかしい・先頭がないときは null */
export function buildImageUrl(
  key: string | null,
  baseUrl: string | null,
): string | null {
  if (!key || !baseUrl || !isSafeImageKey(key)) return null;
  const path = key.split("/").map(encodeURIComponent).join("/");
  return `${baseUrl}/${path}`;
}

/** 画面に出してよい画像の URL か（http/https のみ）。コードに直接書いた URL の確認に使う */
export function safeImageUrl(value: string | null): string | null {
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

/** 写真の API がそのままの種類で返してよい画像（SVG はスクリプトを含められるので入れない） */
export const SERVABLE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;

/** 写真の API が返す Content-Type。決まった画像以外は、ブラウザに開かせない種類にする */
export function servableContentType(contentType: string | null): string {
  const type = contentType?.split(";")[0].trim().toLowerCase() ?? "";
  return (SERVABLE_IMAGE_TYPES as readonly string[]).includes(type)
    ? type
    : "application/octet-stream";
}

/** 保存先から読んだ写真 */
export type StoredImage = {
  body: ReadableStream;
  contentType: string | null;
  etag: string;
};

/** 写真の保存先（R2）。読むだけ */
export interface ImageStoragePort {
  /** キーの写真を返す。なければ null */
  get(key: string): Promise<StoredImage | null>;
}
