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
  ) {
    super();
  }

  async execute({
    genres,
    excludeId,
    now,
    random,
  }: DrawGachaInput): Promise<GachaResultDto> {
    // 「今日のごはん」を決めるガチャなので、ランチをやっている店だけを候補にする（デザインどおり）
    const candidates: GachaCandidate[] = (await this.stores.findAll())
      .filter((row) => row.servesLunch)
      .map((row) => storeCandidate(toStoreDto(row)));

    // 今日のキッチンカーも候補に入れる（土日は出店がないので入れない）
    const { dates, todayIndex } = getBusinessWeek(now);
    if (todayIndex !== null) {
      const today = dates[todayIndex];
      const schedules = await this.kitchenCars.findSchedulesBetween(
        today,
        today,
      );
      for (const spotId of KITCHEN_CAR_SPOT_IDS) {
        const row = schedules.find((s) => s.spotId === spotId);
        if (row) candidates.push(kitchenCarCandidate(spotId, toEntryDto(row)));
      }
    }

    return pickRandom(filterCandidates(candidates, genres), excludeId, random);
  }
}
