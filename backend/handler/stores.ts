import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { StoreRepository } from "@/backend/repository/StoreRepository";
import { ListStoresUseCase } from "@/backend/usecases/ListStoresUseCase";
import { ListRecommendedStoresUseCase } from "@/backend/usecases/ListRecommendedStoresUseCase";
import { readImageBaseUrl } from "@/backend/domain/image";
import { internalError, NO_STORE } from "./http";

/** GET /api/stores：承認済みの店を新着順で返す */
export async function getStores(): Promise<Response> {
  await connection();
  try {
    const usecase = new ListStoresUseCase(
      new StoreRepository(await getDb()),
      readImageBaseUrl(process.env),
    );
    return Response.json(
      { stores: await usecase.execute() },
      { headers: NO_STORE },
    );
  } catch (error) {
    return internalError(error, "GET /api/stores");
  }
}

/** GET /api/stores/recommended：おすすめの3軒を返す */
export async function getRecommendedStores(): Promise<Response> {
  await connection();
  try {
    const usecase = new ListRecommendedStoresUseCase(
      new StoreRepository(await getDb()),
      readImageBaseUrl(process.env),
    );
    return Response.json(
      { stores: await usecase.execute() },
      { headers: NO_STORE },
    );
  } catch (error) {
    return internalError(error, "GET /api/stores/recommended");
  }
}
