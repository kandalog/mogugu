import { render } from "@testing-library/react";
import { Provider as JotaiProvider } from "jotai";
import { SWRConfig } from "swr";
import { fetcher } from "@/lib/fetcher";

/** テストごとにキャッシュと状態を分けて描画する */
export function renderWithProviders(ui: React.ReactElement) {
  return render(
    <JotaiProvider>
      <SWRConfig
        value={{
          fetcher,
          provider: () => new Map(),
          dedupingInterval: 0,
          shouldRetryOnError: false,
        }}
      >
        {ui}
      </SWRConfig>
    </JotaiProvider>,
  );
}

/** URL ごとに返す JSON を決めた fetch の代わり */
export function mockFetch(
  routes: Record<string, { status?: number; body: unknown }>,
) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  return async (input: RequestInfo | URL, _init?: RequestInit) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
    const route = routes[path];
    if (!route)
      return new Response(JSON.stringify({ error: "not found" }), {
        status: 404,
      });
    return new Response(JSON.stringify(route.body), {
      status: route.status ?? 200,
      headers: { "Content-Type": "application/json" },
    });
  };
}
