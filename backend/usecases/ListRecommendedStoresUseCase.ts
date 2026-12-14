import { BaseUseCase } from "@/lib/base/BaseUseCase";
import {
  toStoreDto,
  type StoreDto,
  type StoreRepositoryPort,
} from "@/backend/domain/store";

/** おすすめ画面に出す店の数（要件：管理者が選んだ3軒） */
export const RECOMMENDED_LIMIT = 3;

export class ListRecommendedStoresUseCase extends BaseUseCase<
  void,
  StoreDto[]
> {
  constructor(private readonly stores: StoreRepositoryPort) {
    super();
  }

  async execute(): Promise<StoreDto[]> {
    const rows = await this.stores.findRecommended(RECOMMENDED_LIMIT);
    return rows.map(toStoreDto);
  }
}
