CREATE TABLE `score` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`round_id` text NOT NULL,
	`player_id` text,
	`team_id` text,
	`hole` integer NOT NULL,
	`strokes` integer NOT NULL,
	`entered_by` text,
	`entered_at` integer NOT NULL,
	FOREIGN KEY (`round_id`) REFERENCES `round`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`player_id`) REFERENCES `player`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_id`) REFERENCES `team`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`entered_by`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "score_owner" CHECK(("score"."player_id" is null) <> ("score"."team_id" is null))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `score_player_idx` ON `score` (`round_id`,`player_id`,`hole`);--> statement-breakpoint
CREATE UNIQUE INDEX `score_team_idx` ON `score` (`round_id`,`team_id`,`hole`);