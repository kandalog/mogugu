import { and, asc, gte, lte } from "drizzle-orm";
import { BaseRepository } from "@/lib/base/BaseRepository";
import {
  kitchenCarSchedules,
  kitchenCarSpots,
  type KitchenCarScheduleRow,
  type KitchenCarSpotRow,
} from "@/lib/schema";
import type { KitchenCarRepositoryPort } from "@/backend/domain/kitchenCar";

export class KitchenCarRepository
  extends BaseRepository
  implements KitchenCarRepositoryPort
{
  async findSpots(): Promise<KitchenCarSpotRow[]> {
    return this.db
      .select()
      .from(kitchenCarSpots)
      .orderBy(asc(kitchenCarSpots.id));
  }

  async findSchedulesBetween(
    from: string,
    to: string,
  ): Promise<KitchenCarScheduleRow[]> {
    return this.db
      .select()
      .from(kitchenCarSchedules)
      .where(
        and(
          gte(kitchenCarSchedules.date, from),
          lte(kitchenCarSchedules.date, to),
        ),
      )
      .orderBy(asc(kitchenCarSchedules.date), asc(kitchenCarSchedules.spotId));
  }
}
