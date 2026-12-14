import type {
  KitchenCarDayDto,
  KitchenCarEntryDto,
  KitchenCarSpotDto,
  KitchenCarWeekDto,
} from "@/backend/domain/kitchenCar";

export type {
  KitchenCarDayDto,
  KitchenCarEntryDto,
  KitchenCarSpotDto,
  KitchenCarWeekDto,
};

export type SelectedSpot = {
  spot: KitchenCarSpotDto;
  day: KitchenCarDayDto;
  entry: KitchenCarEntryDto;
  /** 土日に来週の予定を見ているとき true */
  isNextWeek: boolean;
};

export type KitchenCarSheetProps = {
  selected: SelectedSpot | null;
  onClose: () => void;
  /** 閉じたあと、開いたボタンにフォーカスを戻す */
  onCloseFocus: () => void;
};

export type KitchenCarWeekProps = {
  week: KitchenCarWeekDto;
};
