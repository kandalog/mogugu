import type { KitchenCarSpotId } from "@/lib/constants";

/** キッチンカーA・Bそれぞれの色（Tailwind のクラス） */
export const SPOT_TONE: Record<KitchenCarSpotId, string> = {
  A: "bg-mint",
  B: "bg-pink",
};
