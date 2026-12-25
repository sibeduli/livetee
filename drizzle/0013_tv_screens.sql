CREATE TABLE `tv_screen` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
	`tournament_id` text,
	`row_limit` integer NOT NULL,
	`seconds_per_slide` integer NOT NULL,
	`is_playing` integer NOT NULL,
	`slide` integer NOT NULL,
	`slide_at` integer NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournament`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tv_screen_code_unique` ON `tv_screen` (`code`);