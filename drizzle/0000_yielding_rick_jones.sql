CREATE TABLE `fridge_items` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`quantity` real NOT NULL,
	`unit` text NOT NULL,
	`size` text,
	`expires_at` text,
	`added_at` text NOT NULL
);
