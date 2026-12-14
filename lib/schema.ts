import { sql } from "drizzle-orm";
import {
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/** 承認済みの店。未承認の投稿はスプレッドシートにだけあり、ここには入らない */
export const stores = sqliteTable("stores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  googleMapUrl: text("google_map_url"),
  genre: text("genre"),
  priceRange: text("price_range"),
  comment: text("comment"),
  nickname: text("nickname"),
  walkMinutes: integer("walk_minutes"),
  servesLunch: integer("serves_lunch", { mode: "boolean" })
    .notNull()
    .default(true),
  servesDinner: integer("serves_dinner", { mode: "boolean" })
    .notNull()
    .default(true),
  lat: real("lat"),
  lng: real("lng"),
  photoUrl: text("photo_url"),
  isRecommended: integer("is_recommended", { mode: "boolean" })
    .notNull()
    .default(false),
  recommendReason: text("recommend_reason"),
  recommendOrder: integer("recommend_order"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

/** キッチンカーが来る場所（A・B） */
export const kitchenCarSpots = sqliteTable("kitchen_car_spots", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  lat: real("lat"),
  lng: real("lng"),
});

/** 日ごとのキッチンカーの出店 */
export const kitchenCarSchedules = sqliteTable(
  "kitchen_car_schedules",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    date: text("date").notNull(),
    spotId: text("spot_id")
      .notNull()
      .references(() => kitchenCarSpots.id),
    menu: text("menu").notNull(),
    carName: text("car_name").notNull(),
    price: text("price"),
    hours: text("hours"),
    photoUrl: text("photo_url"),
  },
  (t) => [uniqueIndex("kitchen_car_schedules_date_spot").on(t.date, t.spotId)],
);

export type StoreRow = typeof stores.$inferSelect;
export type KitchenCarSpotRow = typeof kitchenCarSpots.$inferSelect;
export type KitchenCarScheduleRow = typeof kitchenCarSchedules.$inferSelect;
