import type { GenreIconProps } from "./types";

/** ジャンルのアイコンの線。デザインにないジャンルは「そのほか」（点3つ）にする */
const PATHS: Record<string, string> = {
  すべて: "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z",
  // 弁当箱（デザインにないので、ほかのアイコンと同じ線の太さで描いたもの）
  弁当: "M3 7h18v12H3zM3 12h18M11 12v7M6.5 9.5h3M14.5 9.5h3",
  キッチンカー: "M2 7h12v9H2zM14 10h4l3 3.5V16h-7zM5 19h2.5M16 19h2.5M5 10.5h6",
  そのほか: "M6 12h.01M12 12h.01M18 12h.01",
};

export function GenreIcon({ genre, size = 26 }: GenreIconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[genre] ?? PATHS["そのほか"]} />
    </svg>
  );
}
