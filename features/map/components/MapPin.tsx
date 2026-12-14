import { cn } from "@/lib/utils";
import type { MapPoint } from "../types";

type Props = {
  point: MapPoint;
  selected: boolean;
  side: "left" | "right";
};

/** ピンの見た目。店は丸、キッチンカーはA・Bの四角。名札に店名を出す */
export function MapPin({ point, selected, side }: Props) {
  return (
    <span
      className={cn(
        "flex items-center",
        side === "left" ? "flex-row-reverse" : "flex-row",
      )}
    >
      <span className="flex size-11 flex-none items-center justify-center">
        {point.kind === "store" ? (
          <span
            className={cn(
              "flex size-7 items-center justify-center rounded-full border-2 border-ink",
              selected ? "bg-pin" : "bg-yellow",
            )}
          >
            <span
              className={cn(
                "size-2 rounded-full",
                selected ? "bg-white" : "bg-ink",
              )}
            />
          </span>
        ) : (
          <span
            className={cn(
              "flex size-[30px] items-center justify-center rounded-lg border-2 border-ink text-sm leading-none font-black",
              point.spot.id === "A" ? "bg-mint" : "bg-pink",
              selected && "outline-2 outline-offset-1 outline-ink",
            )}
          >
            {point.spot.id}
          </span>
        )}
      </span>
      <span
        className={cn(
          "-mx-1 rounded-full border-2 border-ink px-[9px] py-[3px] text-xs leading-[1.4] font-bold whitespace-nowrap",
          selected ? "bg-ink text-paper" : "bg-white text-ink",
        )}
      >
        {point.label}
      </span>
    </span>
  );
}
