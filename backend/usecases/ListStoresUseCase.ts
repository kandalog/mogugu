import { BaseUseCase } from "@/lib/base/BaseUseCase";
import {
  toStoreDto,
  type StoreDto,
  type StoreRepositoryPort,
} from "@/backend/domain/store";

export class ListStoresUseCase extends BaseUseCase<void, StoreDto[]> {
  constructor(
    private readonly stores: StoreRepositoryPort,
    /** 写真の URL の先頭（環境ごと）。null なら写真を出さない */
    private readonly imageBaseUrl: string | null,
  ) {
    super();
  }

  async execute(): Promise<StoreDto[]> {
    const rows = await this.stores.findAll();
    return rows.map((row) => toStoreDto(row, this.imageBaseUrl));
  }
}
