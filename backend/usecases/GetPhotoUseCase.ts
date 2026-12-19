import { BaseUseCase } from "@/lib/base/BaseUseCase";
import {
  isSafeImageKey,
  type ImageStoragePort,
  type StoredImage,
} from "@/backend/domain/image";

/** 写真を1枚読む。おかしなキーは保存先を見ずに null を返す */
export class GetPhotoUseCase extends BaseUseCase<string, StoredImage | null> {
  constructor(private readonly storage: ImageStoragePort) {
    super();
  }

  async execute(key: string): Promise<StoredImage | null> {
    if (!isSafeImageKey(key)) return null;
    return this.storage.get(key);
  }
}
