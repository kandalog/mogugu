// @vitest-environment jsdom
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockFetch, renderWithProviders } from "@/test/render";
import type { StoreDto } from "../types";
import { StoreListPage } from "./StoreListPage";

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

const store = (id: number, patch: Partial<StoreDto>): StoreDto => ({
  id,
  name: `店${id}`,
  googleMapUrl: `https://maps.app.goo.gl/${id}`,
  placeId: null,
  genre: "弁当",
  priceRange: "under_1000",
  walkMinutes: 4,
  lat: null,
  lng: null,
  photoUrl: null,
  comment: null,
  recommendReason: null,
  createdAt: "",
  ...patch,
});

const week = { spots: [], days: [], todayIndex: null };

afterEach(() => vi.unstubAllGlobals());

describe("StoreListPage", () => {
  it("店をカードで並べ、絞り込みで件数が変わり、該当なしなら案内を出す", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({
        "/api/stores": {
          body: {
            stores: [
              store(1, { lat: 35.67, lng: 139.7, priceRange: "1000_2000" }),
              store(2, { name: "ジャンルなしの店", genre: null }),
            ],
          },
        },
        "/api/kitchen-cars": { body: week },
      }),
    );
    renderWithProviders(<StoreListPage />);

    expect(await screen.findByText("2件のお店（新着順）")).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: /マップで開く.*店1/ })
        .getAttribute("href"),
    ).toBe("/map?store=1");
    // 位置がない店には「マップで開く」を出さない
    expect(
      screen.queryByRole("link", { name: /マップで開く.*ジャンルなしの店/ }),
    ).toBeNull();

    const genres = screen.getByRole("group", { name: "ジャンル" });
    await userEvent.click(within(genres).getByRole("button", { name: "弁当" }));
    expect(screen.getByText("1件のお店（新着順）")).toBeTruthy();
    expect(screen.queryByText("ジャンルなしの店")).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "〜1,000円" }));
    expect(screen.getByText("この条件のお店はまだありません")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "店を教える" })).toHaveLength(2);
  });

  it("読み込めなかったら、もう一度読み込むボタンを出す", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({
        "/api/stores": { status: 500, body: { error: "x" } },
        "/api/kitchen-cars": { body: week },
      }),
    );
    renderWithProviders(<StoreListPage />);
    expect(
      await screen.findByRole("button", { name: "もう一度読み込む" }),
    ).toBeTruthy();
    expect(screen.getByText("うまく読み込めませんでした")).toBeTruthy();
  });
});
