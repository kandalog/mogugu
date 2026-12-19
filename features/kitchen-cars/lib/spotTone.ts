import type { KitchenCarSpotId } from "@/lib/constants";

/** キッチンカーA・Bそれぞれの札の色（Tailwind のクラス） */
export const SPOT_TONE: Record<KitchenCarSpotId, string> = {
  A: "bg-spot-a-bg",
  B: "bg-spot-b-bg",
};

/** 曜日の下に出す、A・Bが来るかどうかの点の色 */
export const SPOT_DOT: Record<KitchenCarSpotId, string> = {
  A: "bg-spot-a",
  B: "bg-spot-b",
};
