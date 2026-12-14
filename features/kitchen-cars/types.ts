import type {
  KitchenCarDayDto,
  KitchenCarEntryDto,
  KitchenCarSpotDto,
  KitchenCarWeekDto,
} from "@/backend/domain/kitchenCar";
import type { KitchenCarSpotId } from "@/lib/constants";

export type {
  KitchenCarDayDto,
  KitchenCarEntryDto,
  KitchenCarSpotDto,
  KitchenCarWeekDto,
};

/** A・Bそれぞれの色 */
export const SPOT_TONE: Record<KitchenCarSpotId, string> = {
  A: "bg-mint",
  B: "bg-pink",
};

export type SelectedSpot = {
  spot: KitchenCarSpotDto;
  day: KitchenCarDayDto;
  entry: KitchenCarEntryDto;
};
