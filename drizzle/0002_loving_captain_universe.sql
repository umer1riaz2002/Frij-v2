CREATE TABLE `conversion_rates` (
	`food` text NOT NULL,
	`from_unit` text NOT NULL,
	`to_unit` text NOT NULL,
	`rate` real NOT NULL,
	`saved_at` text NOT NULL,
	PRIMARY KEY(`food`, `from_unit`, `to_unit`)
);
