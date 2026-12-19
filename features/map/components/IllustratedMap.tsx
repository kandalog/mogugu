"use client";

import { OFFICE_LOCATION } from "@/lib/constants";
import { createProjector } from "../lib/project";
import type { MapViewProps } from "../types";
import { MapPin } from "./MapPin";

/**
 * Googleマップのキーがないときに出す、イメージの地図。
 * 道や緑は飾りで、ピンの位置だけが実際の緯度経度の並びを表す。
 */
export function IllustratedMap({ points, selectedId, onSelect }: MapViewProps) {
  const project = createProjector([OFFICE_LOCATION, ...points]);
  const office = project(OFFICE_LOCATION);
  // 選んだピンを最後に描いて、ほかのピンの名札に隠れないようにする
  const ordered = [...points].sort(
    (a, b) => Number(a.id === selectedId) - Number(b.id === selectedId),
  );

  return (
    <div className="absolute inset-0 overflow-hidden bg-muted">
      <svg
        aria-hidden="true"
        width="100%"
        height="100%"
        viewBox="0 0 390 300"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 block"
      >
        <rect width="390" height="300" fill="#EDEDE8" />
        <path d="M255 0h135v78q-62 26-135-14z" fill="#DCF2E3" />
        <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
          <path d="M-10 112L400 72" strokeWidth="16" />
          <path d="M150-10L190 310" strokeWidth="14" />
          <path d="M-10 222L400 250" strokeWidth="10" />
          <path d="M62-10L40 310" strokeWidth="6" />
          <path d="M290 62L322 310" strokeWidth="6" />
          <path d="M-10 164L170 152" strokeWidth="5" />
          <path d="M182 182L400 160" strokeWidth="5" />
        </g>
        <path
          d="M-10 24Q120 58 244-10"
          stroke="#16181D"
          strokeWidth="4"
          strokeDasharray="10 6"
          fill="none"
        />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-10 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-ink"
        style={{ left: `${office.x}%`, top: `${office.y}%` }}
      />
      <div
        className="pointer-events-none absolute z-10 -translate-x-1/2 translate-y-[8px] rounded-full bg-ink px-2 py-1 text-[11px] leading-[1.3] font-bold whitespace-nowrap text-white select-none"
        style={{ left: `${office.x}%`, top: `${office.y}%` }}
      >
        THE NORTH FACE
      </div>
      {ordered.map((point) => {
        const pos = project(point);
        const selected = point.id === selectedId;
        return (
          <button
            key={point.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(point.id)}
            className="absolute -mt-[22px] flex h-11 items-center border-0 bg-transparent p-0"
            style={
              pos.side === "left"
                ? {
                    right: `${100 - pos.x}%`,
                    top: `${pos.y}%`,
                    marginRight: -22,
                  }
                : { left: `${pos.x}%`, top: `${pos.y}%`, marginLeft: -22 }
            }
          >
            <MapPin point={point} selected={selected} side={pos.side} />
          </button>
        );
      })}
      <p className="absolute top-2 right-2 m-0 rounded-full border border-ink bg-white px-2 py-[3px] text-[11px] leading-[1.4] font-bold">
        地図はイメージです
      </p>
    </div>
  );
}
