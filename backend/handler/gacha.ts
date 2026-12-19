import { connection, type NextRequest } from "next/server";
import { z } from "zod";
import { GACHA_GENRES } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { KitchenCarRepository } from "@/backend/repository/KitchenCarRepository";
import { StoreRepository } from "@/backend/repository/StoreRepository";
import { DrawGachaUseCase } from "@/backend/usecases/DrawGachaUseCase";
import { readImageBaseUrl } from "@/backend/domain/image";
import { internalError, jsonError, NO_STORE } from "./http";

const querySchema = z.object({
  genres: z.array(z.enum(GACHA_GENRES)),
  excludeId: z.string().max(64).nullable(),
});

/** GET /api/gacha?genres=カレー,麺&exclude=store-1：候補からランダムに1件返す */
export async function drawGacha(request: NextRequest): Promise<Response> {
  await connection();
  const params = request.nextUrl.searchParams;
  const parsed = querySchema.safeParse({
    genres: (params.get("genres") ?? "").split(",").filter(Boolean),
    excludeId: params.get("exclude"),
  });
  if (!parsed.success)
    return jsonError(400, "ジャンルの指定が正しくありません");

  try {
    const db = await getDb();
    const usecase = new DrawGachaUseCase(
      new StoreRepository(db),
      new KitchenCarRepository(),
      readImageBaseUrl(process.env),
    );
    const result = await usecase.execute({ ...parsed.data, now: new Date() });
    return Response.json({ result }, { headers: NO_STORE });
  } catch (error) {
    return internalError(error, "GET /api/gacha");
  }
}
