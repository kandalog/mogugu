import { BaseUseCase } from "@/lib/base/BaseUseCase";
import {
  toStoreDto,
  type StoreDto,
  type StoreRepositoryPort,
} from "@/backend/domain/store";

export class ListStoresUseCase extends BaseUseCase<void, StoreDto[]> {
  constructor(private readonly stores: StoreRepositoryPort) {
    super();
  }

  async execute(): Promise<StoreDto[]> {
    const rows = await this.stores.findAll();
    return rows.map(toStoreDto);
  }
}
