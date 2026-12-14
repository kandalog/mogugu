import { formatStoreMeta } from "@/features/stores/lib/format";
import type { GachaCandidate, GachaResultView } from "../types";

export function toResultView(result: GachaCandidate): GachaResultView {
  if (result.kind === "store") {
    const { store } = result;
    return {
      name: store.name,
      meta: formatStoreMeta(store),
      comment: store.comment ?? "",
      href: store.googleMapUrl,
      linkLabel: "マップで開く",
      external: true,
    };
  }
  return {
    name: `スポット${result.spotId}：${result.entry.menu}`,
    meta: `キッチンカー・${result.entry.carName}・今日の出店`,
    comment: "今日だけのメニューです。売り切れる前にどうぞ。",
    href: "/kitchen-car",
    linkLabel: "キッチンカーの予定を見る",
    external: false,
  };
}
