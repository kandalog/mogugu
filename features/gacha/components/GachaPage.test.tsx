// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { GachaPage } from "./GachaPage";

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

const storeResult = {
  kind: "store",
  id: "store-1",
  store: {
    id: 1,
    name: "かどのカレー店",
    googleMapUrl: "https://maps.app.goo.gl/1",
    genre: "弁当",
    priceRange: "under_1000",
    walkMinutes: 4,
    lat: null,
    lng: null,
    photoUrl: null,
    comment: "スパイス強め",
    recommendReason: null,
    createdAt: "",
  },
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/** ガチャ以外（引く前の写真の飾りが読むお店の一覧）には空の一覧を返す */
const withStores =
  (gacha: (url: string) => Promise<Response>) => async (url: string) =>
    String(url).includes("/api/gacha") ? gacha(url) : json({ stores: [] });

const gachaCalls = (mock: { mock: { calls: unknown[][] } }) =>
  mock.mock.calls.filter((c) => String(c[0]).includes("/api/gacha"));

/** 引く前の大きなタップ面 */
const firstSpin = () =>
  screen.getByRole("button", { name: /ここをタップして、もぐぐる/ });

afterEach(() => vi.unstubAllGlobals());

describe("GachaPage", () => {
  it("選んだジャンルと前回の結果を渡して引き、結果を出す（写真は出さない）", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(
      withStores(async () => json({ result: storeResult })),
    );
    vi.stubGlobal("fetch", fetchMock);
    renderWithProviders(<GachaPage />);

    await userEvent.click(screen.getByRole("button", { name: "弁当" }));
    await userEvent.click(firstSpin());

    expect(await screen.findByText("かどのカレー店")).toBeTruthy();
    expect(screen.getByText("弁当・〜1,000円・徒歩4分")).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
    expect(String(gachaCalls(fetchMock)[0][0])).toContain(
      `genres=${encodeURIComponent("弁当")}`,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "もう一回もぐぐる" }),
    );
    await waitFor(() => expect(gachaCalls(fetchMock)).toHaveLength(2));
    expect(String(gachaCalls(fetchMock)[1][0])).toContain("exclude=store-1");
  });

  it("もう一回引いて失敗したら、前の結果を残したままその旨を出す", async () => {
    const gacha = vi
      .fn()
      .mockResolvedValueOnce(json({ result: storeResult }))
      .mockResolvedValueOnce(json({ error: "x" }, 500));
    const fetchMock = vi.fn(withStores(gacha));
    vi.stubGlobal("fetch", fetchMock);
    renderWithProviders(<GachaPage />);

    await userEvent.click(firstSpin());
    await screen.findByText("かどのカレー店");
    await userEvent.click(
      screen.getByRole("button", { name: "もう一回もぐぐる" }),
    );

    expect((await screen.findByRole("alert")).textContent).toContain(
      "うまく引けませんでした",
    );
  });

  it("ジャンルを変えたら前の結果を消す", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(withStores(async () => json({ result: storeResult }))),
    );
    renderWithProviders(<GachaPage />);

    await userEvent.click(firstSpin());
    await screen.findByText("かどのカレー店");
    await userEvent.click(screen.getByRole("button", { name: "弁当" }));
    expect(screen.queryByText("かどのカレー店")).toBeNull();
    expect(firstSpin()).toBeTruthy();
  });

  it("候補がなければ、その旨を出す", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(withStores(async () => json({ result: null }))),
    );
    renderWithProviders(<GachaPage />);
    await userEvent.click(firstSpin());
    expect(
      await screen.findByText("そのジャンルのお店はまだありません"),
    ).toBeTruthy();
  });
});
