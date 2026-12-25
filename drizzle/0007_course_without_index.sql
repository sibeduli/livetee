DROP INDEX `hole_stroke_index_unique`;--> statement-breakpoint
ALTER TABLE `hole` DROP COLUMN `stroke_index`;--> statement-breakpoint
ALTER TABLE `tee` DROP COLUMN `distances`;