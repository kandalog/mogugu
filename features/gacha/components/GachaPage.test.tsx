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
    genre: "カレー",
    priceRange: "under_1000",
    walkMinutes: 4,
    servesLunch: true,
    servesDinner: false,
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

afterEach(() => vi.unstubAllGlobals());

describe("GachaPage", () => {
  it("選んだジャンルと前回の結果を渡して引き、結果を出す（写真は出さない）", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () =>
      json({ result: storeResult }),
    );
    vi.stubGlobal("fetch", fetchMock);
    renderWithProviders(<GachaPage />);

    await userEvent.click(screen.getByRole("button", { name: "カレー" }));
    await userEvent.click(screen.getByRole("button", { name: "もぐぐる" }));

    expect(await screen.findByText("かどのカレー店")).toBeTruthy();
    expect(screen.getByText("カレー・〜1,000円・徒歩4分")).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      `genres=${encodeURIComponent("カレー")}`,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "もう一回もぐぐる" }),
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(String(fetchMock.mock.calls[1][0])).toContain("exclude=store-1");
  });

  it("もう一回引いて失敗したら、前の結果を残したままその旨を出す", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ result: storeResult }))
      .mockResolvedValueOnce(json({ error: "x" }, 500));
    vi.stubGlobal("fetch", fetchMock);
    renderWithProviders(<GachaPage />);

    await userEvent.click(screen.getByRole("button", { name: "もぐぐる" }));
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
      vi.fn(async () => json({ result: storeResult })),
    );
    renderWithProviders(<GachaPage />);

    await userEvent.click(screen.getByRole("button", { name: "もぐぐる" }));
    await screen.findByText("かどのカレー店");
    await userEvent.click(screen.getByRole("button", { name: "麺" }));
    expect(screen.queryByText("かどのカレー店")).toBeNull();
    expect(
      screen.getByText("ボタンを押すと、今日の一軒が決まります"),
    ).toBeTruthy();
  });

  it("候補がなければ、その旨を出す", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => json({ result: null })),
    );
    renderWithProviders(<GachaPage />);
    await userEvent.click(screen.getByRole("button", { name: "もぐぐる" }));
    expect(
      await screen.findByText("そのジャンルのお店はまだありません"),
    ).toBeTruthy();
  });
});
