import {
  expandWeeklyPlan,
  type KitchenCarRepositoryPort,
  type KitchenCarSchedule,
  type KitchenCarSpot,
} from "@/backend/domain/kitchenCar";
import {
  KITCHEN_CAR_CLOSED_DAYS,
  KITCHEN_CAR_SPOTS,
  KITCHEN_CAR_WEEKLY_PLAN,
} from "./kitchenCarData";

/**
 * キッチンカーの場所と出店。ほとんど変わらないので、DB ではなくコードのデータ（kitchenCarData.ts）から返す。
 * DB に移すときは、この Port を実装したリポジトリに差し替える
 */
export class KitchenCarRepository implements KitchenCarRepositoryPort {
  async findSpots(): Promise<KitchenCarSpot[]> {
    return KITCHEN_CAR_SPOTS;
  }

  async findSchedulesBetween(
    from: string,
    to: string,
  ): Promise<KitchenCarSchedule[]> {
    return expandWeeklyPlan(
      KITCHEN_CAR_WEEKLY_PLAN,
      KITCHEN_CAR_CLOSED_DAYS,
      from,
      to,
    );
  }
}
