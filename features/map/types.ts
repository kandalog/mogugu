import type { Genre } from "@/lib/constants";
import type {
  KitchenCarEntryDto,
  KitchenCarSpotDto,
} from "@/backend/domain/kitchenCar";
import type { StoreDto } from "@/backend/domain/store";

/** 地図に出す点。店（番号なしのピン）とキッチンカー（A・Bのピン） */
export type MapPoint =
  | {
      kind: "store";
      id: string;
      label: string;
      lat: number;
      lng: number;
      store: StoreDto;
    }
  | {
      kind: "spot";
      id: string;
      label: string;
      lat: number;
      lng: number;
      spot: KitchenCarSpotDto;
      /** 今日の出店。土日や出店なしの日は null */
      entry: KitchenCarEntryDto | null;
    };

export type LatLng = { lat: number; lng: number };

/** 地図の中での位置（%）と、名札を左右どちらに出すか */
export type ScreenPosition = { x: number; y: number; side: "left" | "right" };

export type MapViewProps = {
  points: MapPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export type MapPinProps = {
  point: MapPoint;
  selected: boolean;
  side: "left" | "right";
};

export type GoogleMapViewProps = MapViewProps & {
  apiKey: string;
  mapId: string;
};

export type MapGenreOption = Genre | "すべて";

export type MapContentProps = {
  storePoints: MapPoint[];
  spotPoints: MapPoint[];
  initialSpotId: string | null;
  /** キッチンカーの予定を読み込めなかったとき true */
  spotsUnavailable: boolean;
  onRetrySpots: () => void;
};

export type MapDetailCardProps = { point: MapPoint };
