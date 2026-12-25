CREATE TABLE `division` (
	`id` text PRIMARY KEY NOT NULL,
	`tournament_id` text NOT NULL,
	`name` text NOT NULL,
	`position` integer NOT NULL,
	`min_handicap` integer,
	`max_handicap` integer,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournament`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `division_tournament_idx` ON `division` (`tournament_id`);--> statement-breakpoint
CREATE TABLE `round` (
	`id` text PRIMARY KEY NOT NULL,
	`tournament_id` text NOT NULL,
	`date` text NOT NULL,
	`start_time` text NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournament`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `round_tournament_idx` ON `round` (`tournament_id`);--> statement-breakpoint
CREATE TABLE `tournament` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`status` text NOT NULL,
	`play_type` text NOT NULL,
	`scramble_label` text NOT NULL,
	`scoring` text NOT NULL,
	`start_type` text NOT NULL,
	`division_method` text NOT NULL,
	`tie_break` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tournament_hole` (
	`tournament_id` text NOT NULL,
	`number` integer NOT NULL,
	`par` integer NOT NULL,
	PRIMARY KEY(`tournament_id`, `number`),
	FOREIGN KEY (`tournament_id`) REFERENCES `tournament`(`id`) ON UPDATE no action ON DELETE cascade
);
