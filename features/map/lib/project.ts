import type { LatLng, ScreenPosition } from "../types";

/** ピンを置く範囲（地図の幅・高さに対する%）。下側は詳細カードが重なるので空けておく */
export const PIN_AREA = { left: 12, right: 88, top: 14, bottom: 56 } as const;

/**
 * 緯度経度を、イメージ地図の上の位置（%）に変換する関数を作る。
 * 全部の点（と THE NORTH FACE）が PIN_AREA に収まるように縮尺を決める。
 */
export function createProjector(points: LatLng[], area = PIN_AREA) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = maxLat - minLat || 1e-6;
  const lngSpan = maxLng - minLng || 1e-6;

  return (p: LatLng): ScreenPosition => {
    const x =
      area.left + ((p.lng - minLng) / lngSpan) * (area.right - area.left);
    const y =
      area.top + ((maxLat - p.lat) / latSpan) * (area.bottom - area.top);
    return { x, y, side: x > 55 ? "left" : "right" };
  };
}
