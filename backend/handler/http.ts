/** エラーをJSONで返す。画面にそのまま出せる文言にする */
export function jsonError(
  status: number,
  message: string,
  details?: unknown,
): Response {
  return Response.json(
    { error: message, ...(details ? { details } : {}) },
    { status },
  );
}

/** 想定外のエラーをログに残し、500を返す */
export function internalError(error: unknown, context: string): Response {
  console.error(`[${context}]`, error);
  return jsonError(
    500,
    "うまく読み込めませんでした。少し待ってから、もう一度ためしてください。",
  );
}

/** 毎回最新を返すAPI用。ブラウザやCDNにキャッシュさせない */
export const NO_STORE = { "Cache-Control": "no-store" } as const;
