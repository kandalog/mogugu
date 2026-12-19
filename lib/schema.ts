import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** 承認済みの店。未承認の投稿はスプレッドシートにだけあり、ここには入らない */
export const stores = sqliteTable("stores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  googleMapUrl: text("google_map_url"),
  /** Google の Place ID（ChIJ...）。Googleのお店カードを出すのに使う。Googleの規約で保存してよいのはこれだけ */
  placeId: text("place_id"),
  genre: text("genre"),
  priceRange: text("price_range"),
  comment: text("comment"),
  nickname: text("nickname"),
  walkMinutes: integer("walk_minutes"),
  lat: real("lat"),
  lng: real("lng"),
  /** 写真の R2 のキー（例：stores/1.jpg）。URL は環境ごとに組み立てる */
  imageKey: text("image_key"),
  isRecommended: integer("is_recommended", { mode: "boolean" })
    .notNull()
    .default(false),
  recommendReason: text("recommend_reason"),
  recommendOrder: integer("recommend_order"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export type StoreRow = typeof stores.$inferSelect;
