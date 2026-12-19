import type { D1Database, R2Bucket } from "@cloudflare/workers-types";

declare global {
  interface CloudflareEnv {
    DB: D1Database;
    /** お店などの写真。ローカルでは .wrangler/state の中に置かれる */
    PHOTOS: R2Bucket;
  }
}

export {};
