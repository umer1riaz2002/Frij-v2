CREATE TABLE `grocery_items` (
	`name` text NOT NULL,
	`quantity` real NOT NULL,
	`unit` text NOT NULL,
	PRIMARY KEY(`name`, `unit`)
);
