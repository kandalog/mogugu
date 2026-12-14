"use client";

import { AdvancedMarker, APIProvider, Map } from "@vis.gl/react-google-maps";
import { OFFICE_LOCATION } from "@/lib/constants";
import type { MapViewProps } from "../types";
import { MapPin } from "./MapPin";

type Props = MapViewProps & { apiKey: string; mapId: string };

/** Googleマップの上に、店名つきのピンとキッチンカーA・Bのピンを出す */
export function GoogleMapView({
  apiKey,
  mapId,
  points,
  selectedId,
  onSelect,
}: Props) {
  return (
    <div className="absolute inset-0">
      <APIProvider apiKey={apiKey} language="ja" region="JP">
        <Map
          mapId={mapId}
          defaultCenter={OFFICE_LOCATION}
          defaultZoom={16}
          disableDefaultUI
          zoomControl
          clickableIcons={false}
          gestureHandling="greedy"
          className="size-full"
        >
          <AdvancedMarker
            position={OFFICE_LOCATION}
            clickable={false}
            zIndex={1}
          >
            <span className="rounded-full bg-ink px-2 py-1 text-[11px] leading-[1.3] font-bold text-paper">
              オフィス
            </span>
          </AdvancedMarker>
          {points.map((point) => {
            const selected = point.id === selectedId;
            return (
              <AdvancedMarker
                key={point.id}
                position={point}
                title={point.label}
                zIndex={selected ? 100 : 10}
                anchorLeft="-22px"
                anchorTop="-22px"
                onClick={() => onSelect(point.id)}
              >
                <MapPin point={point} selected={selected} side="right" />
              </AdvancedMarker>
            );
          })}
        </Map>
      </APIProvider>
    </div>
  );
}
