import { BaseUseCase } from "@/lib/base/BaseUseCase";
import {
  buildWeek,
  getBusinessWeek,
  type KitchenCarRepositoryPort,
  type KitchenCarWeekDto,
} from "@/backend/domain/kitchenCar";

export class GetKitchenCarWeekUseCase extends BaseUseCase<
  { now: Date },
  KitchenCarWeekDto
> {
  constructor(private readonly kitchenCars: KitchenCarRepositoryPort) {
    super();
  }

  async execute({ now }: { now: Date }): Promise<KitchenCarWeekDto> {
    const { dates } = getBusinessWeek(now);
    const [spots, schedules] = await Promise.all([
      this.kitchenCars.findSpots(),
      this.kitchenCars.findSchedulesBetween(dates[0], dates[dates.length - 1]),
    ]);
    return buildWeek(now, spots, schedules);
  }
}
