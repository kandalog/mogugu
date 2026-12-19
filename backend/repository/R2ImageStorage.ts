import type { R2Bucket } from "@cloudflare/workers-types";
import type { ImageStoragePort, StoredImage } from "@/backend/domain/image";

/** R2 のバケットから写真を読む */
export class R2ImageStorage implements ImageStoragePort {
  constructor(private readonly bucket: R2Bucket) {}

  async get(key: string): Promise<StoredImage | null> {
    const object = await this.bucket.get(key);
    if (!object) return null;
    return {
      body: object.body as unknown as ReadableStream,
      contentType: object.httpMetadata?.contentType ?? null,
      etag: object.httpEtag,
    };
  }
}
