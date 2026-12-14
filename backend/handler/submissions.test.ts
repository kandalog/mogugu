import { describe, expect, it, vi } from "vitest";
import type { SubmissionGatewayPort } from "@/backend/domain/submission";
import { postSubmission, resolveGateway } from "./submissions";

const req = (body: unknown) =>
  new Request("http://localhost/api/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const gateway = (): SubmissionGatewayPort & {
  send: ReturnType<typeof vi.fn>;
} => ({ send: vi.fn(async () => {}) });

describe("postSubmission", () => {
  it("JSON 以外の Content-Type は 415 にする", async () => {
    const g = gateway();
    const res = await postSubmission(
      new Request("http://localhost/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ name: "x" }),
      }),
      g,
    );
    expect(res.status).toBe(415);
    expect(g.send).not.toHaveBeenCalled();
  });

  it("正しい入力なら送って 201 を返す", async () => {
    const g = gateway();
    const res = await postSubmission(
      req({ name: " かどのカレー店 ", genre: "カレー" }),
      g,
    );
    expect(res.status).toBe(201);
    expect(g.send).toHaveBeenCalledWith(
      expect.objectContaining({ name: "かどのカレー店", genre: "カレー" }),
    );
  });

  it("店名が空なら 400 で、送らない", async () => {
    const g = gateway();
    const res = await postSubmission(req({ name: "  " }), g);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({
      details: { name: ["店名を入れてください"] },
    });
    expect(g.send).not.toHaveBeenCalled();
  });

  it("JSON でなければ 400", async () => {
    expect((await postSubmission(req("{"), gateway())).status).toBe(400);
  });

  it("おとり欄が入っていれば、成功を返すが送らない", async () => {
    const g = gateway();
    const res = await postSubmission(
      req({ name: "spam", website: "http://spam" }),
      g,
    );
    expect(res.status).toBe(201);
    expect(g.send).not.toHaveBeenCalled();
  });

  it("送信先がなければ 503", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await postSubmission(req({ name: "店" }), null)).status).toBe(503);
  });

  it("送信に失敗したら 502", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const g: SubmissionGatewayPort = {
      send: async () => Promise.reject(new Error("down")),
    };
    expect((await postSubmission(req({ name: "店" }), g)).status).toBe(502);
  });
});

describe("resolveGateway", () => {
  it("本番で Googleフォームが未設定なら null", () => {
    expect(resolveGateway({ NODE_ENV: "production" })).toBeNull();
  });
  it("開発では未設定でもログに出すだけの送信先を使う", () => {
    expect(resolveGateway({ NODE_ENV: "development" })).not.toBeNull();
  });
});
