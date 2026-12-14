import type { Database } from "@/lib/db";

/** DB アクセスを担うクラスの基底。DB の取得方法を呼び出し側から隠す */
export abstract class BaseRepository {
  constructor(protected readonly db: Database) {}
}
