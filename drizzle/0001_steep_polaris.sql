CREATE TABLE `farm_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerOpenId` varchar(64) NOT NULL,
	`recordType` varchar(32) NOT NULL,
	`title` varchar(200) NOT NULL,
	`details` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `farm_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `farm_records_owner_type_idx` ON `farm_records` (`ownerOpenId`,`recordType`);