import useSWRMutation from "swr/mutation";
import { fetcher } from "@/lib/fetcher";
import type { DrawGachaArgs, GachaResponse } from "../types";

async function draw(
  url: string,
  { arg }: { arg: DrawGachaArgs },
): Promise<GachaResponse> {
  const params = new URLSearchParams();
  if (arg.genres.length > 0) params.set("genres", arg.genres.join(","));
  if (arg.excludeId) params.set("exclude", arg.excludeId);
  const query = params.toString();
  return fetcher<GachaResponse>(query ? `${url}?${query}` : url);
}

/** ガチャを引く。前回の結果は excludeId で外す */
export function useGacha() {
  return useSWRMutation<GachaResponse, Error, string, DrawGachaArgs>(
    "/api/gacha",
    draw,
  );
}
