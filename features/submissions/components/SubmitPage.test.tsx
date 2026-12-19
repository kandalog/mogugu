// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockFetch, renderWithProviders } from "@/test/render";
import { SubmitPage } from "./SubmitPage";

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

afterEach(() => vi.unstubAllGlobals());

describe("SubmitPage", () => {
  it("店名が空のまま送ると、店名の欄と送信ボタンの近くにエラーを出す", async () => {
    const fetchMock = vi.fn(mockFetch({}));
    vi.stubGlobal("fetch", fetchMock);
    renderWithProviders(<SubmitPage />);

    await userEvent.click(screen.getByRole("button", { name: "送る" }));

    expect(await screen.findByText("店名を入れてください")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain(
      "店名がまだ入っていません",
    );
    expect(screen.getByLabelText(/店名/).getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("送るとお礼を出し、「もう1軒教える」で空のフォームにもどる", async () => {
    const fetchMock = vi.fn(
      mockFetch({ "/api/submissions": { status: 201, body: { ok: true } } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    renderWithProviders(<SubmitPage />);

    await userEvent.type(screen.getByLabelText(/店名/), "かどのカレー店");
    await userEvent.click(screen.getByRole("button", { name: "弁当" }));
    await userEvent.click(screen.getByRole("button", { name: "送る" }));

    expect(await screen.findByText("ありがとう！")).toBeTruthy();
    expect(screen.getByText(/「かどのカレー店」を受け取りました/)).toBeTruthy();
    const body = JSON.parse(fetchMock.mock.calls[0][1]!.body as string);
    expect(body).toMatchObject({ name: "かどのカレー店", genre: "弁当" });

    await waitFor(() =>
      expect(document.activeElement?.textContent).toBe("ありがとう！"),
    );

    await userEvent.click(
      screen.getByRole("button", { name: "もう1軒教える" }),
    );
    const nameInput = screen.getByLabelText(/店名/) as HTMLInputElement;
    expect(nameInput.value).toBe("");
    await waitFor(() => expect(document.activeElement).toBe(nameInput));
  });

  it("送信に失敗したら、その旨を出してフォームを残す", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        mockFetch({
          "/api/submissions": {
            status: 502,
            body: { error: "送信できませんでした。" },
          },
        }),
      ),
    );
    renderWithProviders(<SubmitPage />);

    await userEvent.type(screen.getByLabelText(/店名/), "店");
    await userEvent.click(screen.getByRole("button", { name: "送る" }));

    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain(
        "送信できませんでした。",
      ),
    );
    expect((screen.getByLabelText(/店名/) as HTMLInputElement).value).toBe(
      "店",
    );
  });
});
