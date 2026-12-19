// @vitest-environment jsdom
import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StoreDto } from "@/backend/domain/store";
import { mockFetch, renderWithProviders } from "@/test/render";

// Next.js と同じく、history.replaceState で URL を書き換えると useSearchParams が変わるようにする。
// Next.js はこの更新を transition で行う（すぐには反映されない）ので、ここでも startTransition で流す
const url = vi.hoisted(() => ({
  params: new URLSearchParams(),
  listeners: new Set<() => void>(),
  /** true のあいだは URL の変化を画面に届けない（届くのが遅れた状態を作る） */
  hold: false,
  notify() {
    if (!this.hold) this.listeners.forEach((listener) => listener());
  },
}));
vi.mock("next/navigation", async () => {
  const { startTransition, useEffect, useState } = await import("react");
  return {
    useSearchParams: () => {
      const [params, setParams] = useState(url.params);
      useEffect(() => {
        const listener = () => startTransition(() => setParams(url.params));
        url.listeners.add(listener);
        return () => void url.listeners.delete(listener);
      }, []);
      return params;
    },
  };
});
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const store = (id: number, patch: Partial<StoreDto> = {}): StoreDto => ({
  id,
  name: `店${id}`,
  googleMapUrl: `https://maps.app.goo.gl/${id}`,
  placeId: null,
  genre: "弁当",
  priceRange: "under_1000",
  walkMinutes: 4,
  lat: 35.67 + id / 1000,
  lng: 139.7,
  photoUrl: null,
  comment: null,
  recommendReason: null,
  createdAt: "",
  ...patch,
});

/** Googleマップのキーがない状態（イメージの地図）で MapPage を読み込む */
async function renderMapPage(query: string) {
  url.params = new URLSearchParams(query);
  url.hold = false;
  const replaceState = vi
    .spyOn(window.history, "replaceState")
    .mockImplementation((_data, _unused, next) => {
      url.params = new URL(String(next), "http://localhost").searchParams;
      url.notify();
    });
  vi.stubGlobal(
    "fetch",
    mockFetch({
      "/api/stores": {
        body: { stores: [store(1), store(2, { genre: null })] },
      },
      "/api/kitchen-cars": { body: { spots: [], days: [], todayIndex: null } },
    }),
  );
  const { MapPage } = await import("./MapPage");
  renderWithProviders(<MapPage />);
  return { replaceState };
}

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY", "");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("MapPage", () => {
  it("?store= で来たら、そのお店を選んだ状態で開く", async () => {
    await renderMapPage("store=2");
    expect(await screen.findByRole("article", { name: "店2" })).toBeTruthy();
  });

  it("指定がなければ、何も選ばずに開く", async () => {
    await renderMapPage("");
    expect(await screen.findByText("ピンを押すと詳細が出ます")).toBeTruthy();
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("知らないお店の ID なら、何も選ばない", async () => {
    await renderMapPage("store=999");
    expect(await screen.findByText("ピンを押すと詳細が出ます")).toBeTruthy();
  });

  it("ピンを選ぶと URL に反映し、ジャンルで見えなくなったら選ぶのをやめる", async () => {
    const { replaceState } = await renderMapPage("");
    await userEvent.click(await screen.findByRole("button", { name: "店2" }));
    expect(screen.getByRole("article", { name: "店2" })).toBeTruthy();
    expect(replaceState).toHaveBeenLastCalledWith(null, "", "/?store=2");

    // 店2 はジャンルなしなので、「弁当」にすると見えなくなる
    const genres = screen.getByRole("group", { name: "ジャンル" });
    await userEvent.click(within(genres).getByRole("button", { name: "弁当" }));
    expect(screen.queryByRole("article")).toBeNull();
    expect(replaceState).toHaveBeenLastCalledWith(null, "", "/");
  });

  it("続けて別のピンを押すと、最後に押したピンが選ばれる", async () => {
    await renderMapPage("");
    await userEvent.click(await screen.findByRole("button", { name: "店1" }));
    await userEvent.click(screen.getByRole("button", { name: "店2" }));
    await userEvent.click(screen.getByRole("button", { name: "店1" }));
    expect(screen.getByRole("article", { name: "店1" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "店1" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: "店2" }).getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("ピンを押して URL が変わる前にジャンルを変えても、選んだジャンルのままになる", async () => {
    const { replaceState } = await renderMapPage("");
    const pin = await screen.findByRole("button", { name: "店2" });
    const genres = screen.getByRole("group", { name: "ジャンル" });
    // ピンを押した URL が画面に届く前に、ジャンルを押す
    url.hold = true;
    await userEvent.click(pin);
    await userEvent.click(within(genres).getByRole("button", { name: "弁当" }));
    url.hold = false;
    act(() => url.notify());
    expect(
      within(genres)
        .getByRole("button", { name: "弁当" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(screen.queryByRole("article")).toBeNull();
    expect(replaceState).toHaveBeenLastCalledWith(null, "", "/");
  });

  it("見えないジャンルのお店を URL で指定されたら、ジャンルを「すべて」に戻して選ぶ", async () => {
    await renderMapPage("");
    const genres = await screen.findByRole("group", { name: "ジャンル" });
    await userEvent.click(within(genres).getByRole("button", { name: "弁当" }));
    expect(screen.queryByRole("button", { name: "店2" })).toBeNull();

    // ほかの画面から ?store=2（ジャンルなし）で来たときと同じ
    window.history.replaceState(null, "", "/map?store=2");
    expect(await screen.findByRole("article", { name: "店2" })).toBeTruthy();
    expect(
      within(genres)
        .getByRole("button", { name: "すべて" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });
});
