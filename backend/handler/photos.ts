import { getCloudflareContext } from "@opennextjs/cloudflare";
import { connection } from "next/server";
import {
  servableContentType,
  type ImageStoragePort,
} from "@/backend/domain/image";
import { R2ImageStorage } from "@/backend/repository/R2ImageStorage";
import { GetPhotoUseCase } from "@/backend/usecases/GetPhotoUseCase";
import { internalError } from "./http";

/** 写真の API に渡される URL の部分（/api/photos/stores/1.jpg → ["stores", "1.jpg"]） */
export type PhotoRouteContext = { params: Promise<{ key: string[] }> };

/** テストで差し替えられるもの */
export type PhotoDeps = {
  env: Record<string, string | undefined>;
  storage: () => Promise<ImageStoragePort>;
};

const notFound = () => new Response("Not Found", { status: 404 });

async function r2Storage(): Promise<ImageStoragePort> {
  const { env } = await getCloudflareContext({ async: true });
  return new R2ImageStorage(env.PHOTOS);
}

/**
 * GET /api/photos/<キー>：R2 の写真を返す。ローカル専用。
 * 本番では R2 の公開 URL から直接配るので、この API は動かさない（404 を返す）
 */
export async function getPhoto(
  request: Request,
  context: PhotoRouteContext,
): Promise<Response> {
  return servePhoto(request, context, {
    env: process.env,
    storage: r2Storage,
  });
}

/** 写真を返す中身。保存先と環境を外から渡せるようにしてある */
export async function servePhoto(
  request: Request,
  { params }: PhotoRouteContext,
  { env, storage }: PhotoDeps,
): Promise<Response> {
  await connection();
  if (env.NODE_ENV === "production") return notFound();

  const key = (await params).key.join("/");
  try {
    const image = await new GetPhotoUseCase(await storage()).execute(key);
    if (!image) return notFound();
    const headers = {
      // ローカルで写真を入れ直したらすぐ変わるよう、毎回 ETag で確かめさせる
      "Cache-Control": "no-cache",
      ETag: image.etag,
      "X-Content-Type-Options": "nosniff",
    };
    if (request.headers.get("if-none-match") === image.etag) {
      await image.body.cancel();
      return new Response(null, { status: 304, headers });
    }
    return new Response(image.body, {
      headers: {
        ...headers,
        "Content-Type": servableContentType(image.contentType),
      },
    });
  } catch (error) {
    return internalError(error, "GET /api/photos");
  }
}
