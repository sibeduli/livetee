CREATE TABLE `user_preference` (
	`user_id` text PRIMARY KEY NOT NULL,
	`theme_mode` text,
	`text_size` text,
	`locale` text,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
