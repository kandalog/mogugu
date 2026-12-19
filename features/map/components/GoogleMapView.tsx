"use client";

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  type MapMouseEvent,
  useAdvancedMarkerRef,
  useMap,
} from "@vis.gl/react-google-maps";
import { OFFICE_LOCATION } from "@/lib/constants";
import { googlePlaceIdOf } from "../lib/points";
import type {
  GoogleMapViewProps,
  KeepSelectedInViewProps,
  MapViewProps,
  PointMarkerProps,
} from "../types";
import { GooglePlaceDetails } from "./GooglePlaceDetails";
import { MapDetailBody, MapDetailTitle, detailLabel } from "./MapDetailCard";
import { MapPin } from "./MapPin";

/**
 * Googleマップの上に、店名つきのピンとキッチンカーA・Bのピン（自作）を出す。
 * ピンを押すと、Place ID のある店は下のパネルに Googleのお店カードを出す。
 * キッチンカーと Place ID 未登録の店は、ピンの上の吹き出しで自作の詳細を出す
 */
export function GoogleMapView({
  apiKey,
  mapId,
  points,
  selectedId,
  onSelect,
}: GoogleMapViewProps) {
  // 地図にもともとあるGoogleのお店のアイコンを押したときの、そのお店の Place ID
  const [googlePlace, setGooglePlace] = useState<string | null>(null);
  const selectedPoint = points.find((p) => p.id === selectedId) ?? null;
  // 開いたときの地図の中心：URLで指定されたピン（なければオフィス）。あとから選び直しても使わない
  const [initialCenter] = useState(() =>
    selectedPoint
      ? { lat: selectedPoint.lat, lng: selectedPoint.lng }
      : OFFICE_LOCATION,
  );
  // URLで指定されて開いたピンの吹き出しだけは、画面に収まるよう地図を動かす。
  // ユーザーがピンを押したあとは、地図を動かさない
  const [autoPanId, setAutoPanId] = useState(selectedId);
  // ユーザーが押したピン。押したときは地図を動かさない（KeepSelectedInView）
  const clickedIdRef = useRef<string | null>(null);

  // ほかの画面から別のピンを指定して来たら、Googleのアイコンで開いていたカードは閉じる
  const [prevSelectedId, setPrevSelectedId] = useState(selectedId);
  if (selectedId !== prevSelectedId) {
    setPrevSelectedId(selectedId);
    if (selectedId !== null) setGooglePlace(null);
  }
  // ほかの画面に移って隠れるときも閉じる（戻ったときに古いカードが残らないように）
  useLayoutEffect(() => () => setGooglePlace(null), []);

  const handleMapClick = (event: MapMouseEvent) => {
    const { placeId } = event.detail;
    if (!placeId) return;
    // Google標準の簡単な吹き出しの代わりに、Googleのお店カードを出す
    event.stop();
    onSelect(null);
    setAutoPanId(null);
    setGooglePlace(placeId);
  };

  const selectPoint = useCallback<MapViewProps["onSelect"]>(
    (id) => {
      clickedIdRef.current = id;
      setGooglePlace(null);
      setAutoPanId(null);
      onSelect(id);
    },
    [onSelect],
  );

  // 下のパネルに出すお店：Googleのアイコンを押したお店か、選んだピンのお店（Place ID があるとき）
  const selectedPlaceId = googlePlaceIdOf(selectedPoint);
  const panelPlaceId = googlePlace ?? selectedPlaceId;
  const closePanel = () => {
    if (googlePlace) setGooglePlace(null);
    else onSelect(null);
  };

  return (
    <div className="absolute inset-0">
      <APIProvider apiKey={apiKey} language="ja" region="JP">
        <Map
          mapId={mapId}
          defaultCenter={initialCenter}
          defaultZoom={16}
          disableDefaultUI
          zoomControl
          // 地図にもともとあるGoogleのお店のアイコンも押せる（Googleのお店カードを出す）
          clickableIcons
          onClick={handleMapClick}
          gestureHandling="greedy"
          className="size-full"
        >
          <AdvancedMarker
            position={OFFICE_LOCATION}
            clickable={false}
            zIndex={1}
          >
            <span className="rounded-full bg-ink px-2 py-1 text-[11px] leading-[1.3] font-bold whitespace-nowrap text-white select-none">
              THE NORTH FACE
            </span>
          </AdvancedMarker>
          {points.map((point) => (
            <PointMarker
              key={point.id}
              point={point}
              selected={point.id === selectedId}
              autoPan={point.id === autoPanId}
              onSelect={selectPoint}
            />
          ))}
          <KeepSelectedInView
            point={selectedPoint}
            clickedIdRef={clickedIdRef}
          />
        </Map>
        {/* Googleのお店カードは、吹き出しだと地図を隠しすぎるので、下のパネルに出す */}
        {panelPlaceId && (
          <GooglePlaceDetails
            key={panelPlaceId}
            placeId={panelPlaceId}
            onClose={closePanel}
          />
        )}
      </APIProvider>
    </div>
  );
}

/**
 * 選んでいるピンが画面の外にあるときだけ、そこまで地図を動かす。
 * ほかの画面から別のお店を指定して来たときや、データが後から届いたとき用。
 * ユーザーがピンを押したときは動かさない
 */
function KeepSelectedInView({ point, clickedIdRef }: KeepSelectedInViewProps) {
  const map = useMap();
  const id = point?.id ?? null;
  const lat = point?.lat;
  const lng = point?.lng;
  // 同じ点ならデータを取り直しても動かさないよう、オブジェクトではなく id と座標で見る
  useEffect(() => {
    if (!map || id === null || lat === undefined || lng === undefined) return;
    if (clickedIdRef.current === id) return;
    const target = { lat, lng };
    const panIfOutside = () => {
      const bounds = map.getBounds();
      if (bounds && !bounds.contains(target)) map.panTo(target);
    };
    // 作ったばかりの地図は、最初に表示し終わるまで範囲（bounds）がわからない
    if (map.getBounds()) {
      panIfOutside();
      return;
    }
    const listener = google.maps.event.addListenerOnce(
      map,
      "idle",
      panIfOutside,
    );
    return () => listener.remove();
  }, [map, id, lat, lng, clickedIdRef]);
  return null;
}

/**
 * ピン1本。選ばれていて Googleのお店カードを出せないときは、そのピンにつなげて自作の吹き出しを出す。
 * 選んだピンが変わっても、変わった2本だけ描き直す
 */
const PointMarker = memo(function PointMarker({
  point,
  selected,
  autoPan,
  onSelect,
}: PointMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={point}
        title={point.label}
        zIndex={selected ? 100 : 10}
        // 自作のピンは、丸（44pxの枠）の中心が地点に来るようにずらす
        anchorLeft="-22px"
        anchorTop="-22px"
        onClick={() => onSelect(point.id)}
      >
        <MapPin point={point} selected={selected} side="right" />
      </AdvancedMarker>
      {selected && marker && !googlePlaceIdOf(point) && (
        <InfoWindow
          anchor={marker}
          headerContent={<MapDetailTitle point={point} />}
          shouldFocus={false}
          // ユーザーがピンを押したときは、吹き出しを開いても地図を動かさない
          disableAutoPan={!autoPan}
          minWidth={240}
          maxWidth={300}
          onCloseClick={() => onSelect(null)}
        >
          {/* Googleマップは吹き出しの文字を Roboto にするので、アプリの書体に戻す */}
          <article
            aria-live="polite"
            aria-label={detailLabel(point)}
            className="flex flex-col gap-1 font-sans text-ink"
          >
            <MapDetailBody point={point} />
          </article>
        </InfoWindow>
      )}
    </>
  );
});
