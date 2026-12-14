// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockFetch, renderWithProviders } from "@/test/render";
import type { KitchenCarWeekDto } from "../types";
import { KitchenCarPage } from "./KitchenCarPage";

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

const entry = (menu: string) => ({
  menu,
  carName: `${menu}号`,
  price: "900円",
  hours: "11:30〜14:00",
  photoUrl: null,
});

const week = (todayIndex: number | null): KitchenCarWeekDto => ({
  spots: [
    { id: "A", name: "広場", lat: 1, lng: 2 },
    { id: "B", name: "駐車場", lat: 1, lng: 2 },
  ],
  todayIndex,
  days: (["月", "火", "水", "木", "金"] as const).map((weekday, i) => ({
    date: `2026-12-${14 + i}`,
    weekday,
    isToday: i === todayIndex,
    entries: {
      A: entry(`${weekday}のA`),
      B: i === 2 ? null : entry(`${weekday}のB`),
    },
  })),
});

afterEach(() => vi.unstubAllGlobals());

describe("KitchenCarPage", () => {
  it("今日の出店を出し、曜日を切り替えられ、出店なしは押せない", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({ "/api/kitchen-cars": { body: week(1) } }),
    );
    renderWithProviders(<KitchenCarPage />);

    expect(await screen.findByText("今日（火）のキッチンカー")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "水曜日" }));
    expect(screen.getByText("水曜日のキッチンカー")).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: /出店なし/ }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("A・Bを押すと詳細が重なって出て、閉じると押したボタンにフォーカスがもどる", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({ "/api/kitchen-cars": { body: week(1) } }),
    );
    renderWithProviders(<KitchenCarPage />);

    const card = await screen.findByRole("button", { name: /火のB/ });
    await userEvent.click(card);
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("値段：900円");
    expect(dialog.textContent).toContain("時間：11:30〜14:00");
    expect(
      screen
        .getByRole("link", { name: "場所をマップで見る" })
        .getAttribute("href"),
    ).toBe("/map?spot=B");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(card));
  });

  it("土日は来週の予定であることがわかるように出す", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({ "/api/kitchen-cars": { body: week(null) } }),
    );
    renderWithProviders(<KitchenCarPage />);

    expect(await screen.findByText("来週の月曜日のキッチンカー")).toBeTruthy();
    expect(screen.getByText("来週の予定")).toBeTruthy();
  });
});
