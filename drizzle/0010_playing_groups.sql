CREATE TABLE `playing_group` (
	`id` text PRIMARY KEY NOT NULL,
	`round_id` text NOT NULL,
	`start_hole` integer NOT NULL,
	`letter` text,
	`tee_time` text,
	FOREIGN KEY (`round_id`) REFERENCES `round`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `playing_group_round_idx` ON `playing_group` (`round_id`);--> statement-breakpoint
CREATE TABLE `playing_group_member` (
	`round_id` text NOT NULL,
	`player_id` text NOT NULL,
	`group_id` text NOT NULL,
	PRIMARY KEY(`round_id`, `player_id`),
	FOREIGN KEY (`round_id`) REFERENCES `round`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`player_id`) REFERENCES `player`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`group_id`) REFERENCES `playing_group`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `playing_group_member_group_idx` ON `playing_group_member` (`group_id`);