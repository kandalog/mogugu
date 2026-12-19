import { connection } from "next/server";
import { KitchenCarRepository } from "@/backend/repository/KitchenCarRepository";
import { GetKitchenCarWeekUseCase } from "@/backend/usecases/GetKitchenCarWeekUseCase";
import { internalError, NO_STORE } from "./http";

/** GET /api/kitchen-cars：今週（月〜金）のキッチンカーの予定を返す */
export async function getKitchenCarWeek(): Promise<Response> {
  await connection();
  try {
    const usecase = new GetKitchenCarWeekUseCase(new KitchenCarRepository());
    return Response.json(await usecase.execute({ now: new Date() }), {
      headers: NO_STORE,
    });
  } catch (error) {
    return internalError(error, "GET /api/kitchen-cars");
  }
}
