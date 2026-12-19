import { BaseUseCase } from "@/lib/base/BaseUseCase";
import { KITCHEN_CAR_SPOT_IDS, type GachaGenre } from "@/lib/constants";
import {
  filterCandidates,
  kitchenCarCandidate,
  pickRandom,
  storeCandidate,
  type GachaCandidate,
  type GachaResultDto,
} from "@/backend/domain/gacha";
import {
  getBusinessWeek,
  toEntryDto,
  type KitchenCarRepositoryPort,
} from "@/backend/domain/kitchenCar";
import { toStoreDto, type StoreRepositoryPort } from "@/backend/domain/store";

export type DrawGachaInput = {
  genres: GachaGenre[];
  excludeId: string | null;
  now: Date;
  random?: () => number;
};

export class DrawGachaUseCase extends BaseUseCase<
  DrawGachaInput,
  GachaResultDto
> {
  constructor(
    private readonly stores: StoreRepositoryPort,
    private readonly kitchenCars: KitchenCarRepositoryPort,
    /** 写真の URL の先頭（環境ごと）。null なら写真を出さない */
    private readonly imageBaseUrl: string | null,
  ) {
    super();
  }

  async execute({
    genres,
    excludeId,
    now,
    random,
  }: DrawGachaInput): Promise<GachaResultDto> {
    const candidates: GachaCandidate[] = (await this.stores.findAll()).map(
      (row) => storeCandidate(toStoreDto(row, this.imageBaseUrl)),
    );

    // 今日のキッチンカーも候補に入れる（土日は出店がないので入れない）
    const { dates, todayIndex } = getBusinessWeek(now);
    if (todayIndex !== null) {
      const today = dates[todayIndex];
      const schedules = await this.kitchenCars.findSchedulesBetween(
        today,
        today,
      );
      for (const spotId of KITCHEN_CAR_SPOT_IDS) {
        const schedule = schedules.find((s) => s.spotId === spotId);
        if (schedule)
          candidates.push(kitchenCarCandidate(spotId, toEntryDto(schedule)));
      }
    }

    return pickRandom(filterCandidates(candidates, genres), excludeId, random);
  }
}
