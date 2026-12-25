CREATE TABLE `hole` (
	`number` integer PRIMARY KEY NOT NULL,
	`par` integer NOT NULL,
	`stroke_index` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hole_stroke_index_unique` ON `hole` (`stroke_index`);--> statement-breakpoint
CREATE TABLE `tee` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`position` integer NOT NULL,
	`distances` text NOT NULL
);
