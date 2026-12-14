CREATE TABLE `kitchen_car_schedules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`spot_id` text NOT NULL,
	`menu` text NOT NULL,
	`car_name` text NOT NULL,
	`price` text,
	`hours` text,
	`photo_url` text,
	FOREIGN KEY (`spot_id`) REFERENCES `kitchen_car_spots`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kitchen_car_schedules_date_spot` ON `kitchen_car_schedules` (`date`,`spot_id`);--> statement-breakpoint
CREATE TABLE `kitchen_car_spots` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`lat` real,
	`lng` real
);
--> statement-breakpoint
CREATE TABLE `stores` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`google_map_url` text,
	`genre` text,
	`price_range` text,
	`comment` text,
	`nickname` text,
	`walk_minutes` integer,
	`serves_lunch` integer DEFAULT true NOT NULL,
	`serves_dinner` integer DEFAULT true NOT NULL,
	`lat` real,
	`lng` real,
	`photo_url` text,
	`is_recommended` integer DEFAULT false NOT NULL,
	`recommend_reason` text,
	`recommend_order` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
