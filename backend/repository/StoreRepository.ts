import { asc, desc, eq } from "drizzle-orm";
import { BaseRepository } from "@/lib/base/BaseRepository";
import { stores, type StoreRow } from "@/lib/schema";
import type { StoreRepositoryPort } from "@/backend/domain/store";

export class StoreRepository
  extends BaseRepository
  implements StoreRepositoryPort
{
  async findAll(): Promise<StoreRow[]> {
    return this.db
      .select()
      .from(stores)
      .orderBy(desc(stores.createdAt), desc(stores.id));
  }

  async findRecommended(limit: number): Promise<StoreRow[]> {
    return this.db
      .select()
      .from(stores)
      .where(eq(stores.isRecommended, true))
      .orderBy(asc(stores.recommendOrder), desc(stores.createdAt))
      .limit(limit);
  }
}
