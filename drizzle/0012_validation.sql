CREATE TABLE `award` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tournament_id` text NOT NULL,
	`category` text NOT NULL,
	`title` text,
	`place` integer NOT NULL,
	`player_id` text,
	`team_id` text,
	`decided_by` text,
	`decided_at` integer NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournament`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`player_id`) REFERENCES `player`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_id`) REFERENCES `team`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`decided_by`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `award_tournament_idx` ON `award` (`tournament_id`);--> statement-breakpoint
CREATE TABLE `locked_card` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`round_id` text NOT NULL,
	`player_id` text,
	`team_id` text,
	`locked_by` text,
	`locked_at` integer NOT NULL,
	FOREIGN KEY (`round_id`) REFERENCES `round`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`player_id`) REFERENCES `player`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_id`) REFERENCES `team`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`locked_by`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "locked_card_owner" CHECK(("locked_card"."player_id" is null) <> ("locked_card"."team_id" is null))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `locked_card_player_idx` ON `locked_card` (`round_id`,`player_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `locked_card_team_idx` ON `locked_card` (`round_id`,`team_id`);