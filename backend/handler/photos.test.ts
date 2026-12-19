import { describe, expect, it, vi } from "vitest";
import type { ImageStoragePort } from "@/backend/domain/image";
import { servePhoto } from "./photos";

vi.mock("next/server", () => ({ connection: async () => {} }));

const request = new Request("http://localhost/api/photos/stores/1.jpg");
const ctx = (key: string[]) => ({ params: Promise.resolve({ key }) });

function storageWith(
  files: Record<string, { body: string; contentType: string | null }>,
) {
  const get = vi.fn(async (key: string) => {
    const file = files[key];
    if (!file) return null;
    return {
      body: new Response(file.body).body as ReadableStream,
      contentType: file.contentType,
      etag: '"etag-1"',
    };
  });
  const storage: ImageStoragePort = { get };
  return { get, storage: async () => storage };
}

const dev = { NODE_ENV: "development" };

describe("GET /api/photos/<キー>", () => {
  it("R2 の写真を、種類とキャッシュの指定をつけて返す", async () => {
    const { storage } = storageWith({
      "stores/1.jpg": { body: "jpeg-bytes", contentType: "image/jpeg" },
    });
    const res = await servePhoto(request, ctx(["stores", "1.jpg"]), {
      env: dev,
      storage,
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/jpeg");
    expect(res.headers.get("Cache-Control")).toBe("no-cache");
    expect(res.headers.get("ETag")).toBe('"etag-1"');
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(await res.text()).toBe("jpeg-bytes");
  });

  it("ないキーは 404", async () => {
    const { storage } = storageWith({});
    const res = await servePhoto(request, ctx(["stores", "none.jpg"]), {
      env: dev,
      storage,
    });
    expect(res.status).toBe(404);
  });

  it("上の階層をさすキーは、保存先を見ずに 404", async () => {
    const { get, storage } = storageWith({});
    const res = await servePhoto(request, ctx(["..", "secret"]), {
      env: dev,
      storage,
    });
    expect(res.status).toBe(404);
    expect(get).not.toHaveBeenCalled();
  });

  it("画像以外が置かれていたら、ページとして開かせない種類で返す", async () => {
    const { storage } = storageWith({
      "stores/x.jpg": { body: "<script>", contentType: "text/html" },
    });
    const res = await servePhoto(request, ctx(["stores", "x.jpg"]), {
      env: dev,
      storage,
    });
    expect(res.headers.get("Content-Type")).toBe("application/octet-stream");
  });

  it("SVG はスクリプトを含められるので、そのままの種類では返さない", async () => {
    const { storage } = storageWith({
      "stores/x.svg": { body: "<svg/>", contentType: "image/svg+xml" },
    });
    const res = await servePhoto(request, ctx(["stores", "x.svg"]), {
      env: dev,
      storage,
    });
    expect(res.headers.get("Content-Type")).toBe("application/octet-stream");
  });

  it("ETag が同じなら 304 を返す", async () => {
    const { storage } = storageWith({
      "stores/1.jpg": { body: "jpeg-bytes", contentType: "image/jpeg" },
    });
    const res = await servePhoto(
      new Request("http://localhost/api/photos/stores/1.jpg", {
        headers: { "If-None-Match": '"etag-1"' },
      }),
      ctx(["stores", "1.jpg"]),
      { env: dev, storage },
    );
    expect(res.status).toBe(304);
    expect(await res.text()).toBe("");
  });

  it("本番では動かさない（404）", async () => {
    const { get, storage } = storageWith({
      "stores/1.jpg": { body: "jpeg-bytes", contentType: "image/jpeg" },
    });
    const res = await servePhoto(request, ctx(["stores", "1.jpg"]), {
      env: { NODE_ENV: "production" },
      storage,
    });
    expect(res.status).toBe(404);
    expect(get).not.toHaveBeenCalled();
  });
});
