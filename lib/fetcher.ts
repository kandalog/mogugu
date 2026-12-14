/** API がエラーを返したときに投げる */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = "通信に失敗しました";
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // 本文が JSON でないときは既定の文言を使う
    }
    throw new ApiError(message, res.status);
  }
  return (await res.json()) as T;
}

/** useSWR 用の GET フェッチャー */
export async function fetcher<T>(url: string): Promise<T> {
  return parse<T>(
    await fetch(url, { headers: { Accept: "application/json" } }),
  );
}

/** JSON を POST する */
export async function postJson<T>(url: string, body: unknown): Promise<T> {
  return parse<T>(
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    }),
  );
}
