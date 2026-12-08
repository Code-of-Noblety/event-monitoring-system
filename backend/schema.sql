-- you have to configure the password
-- you can configure the event user, as long as you also configure DB_USER in .env
CREATE USER 'event_user'@'DB_HOST' IDENTIFIED BY 'set_password'; 

CREATE DATABASE IF NOT EXISTS event_attendance_system;
USE event_attendance_system;

GRANT ALL PRIVILEGES ON event_attendance_system.* TO 'event_user'@'DB_HOST'; -- for testing

CREATE TABLE IF NOT EXISTS `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(30) NOT NULL UNIQUE,
  `email` varchar(254) NOT NULL  UNIQUE,
  `password` varchar(255) NOT NULL,
  `role` ENUM('user', 'admin') DEFAULT 'user' NOT NULL,
  `status` ENUM('pending', 'active', 'suspended') DEFAULT 'pending' NOT NULL, 
  PRIMARY KEY (`user_id`)
);

CREATE TABLE IF NOT EXISTS `events` (
  `event_id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int NOT NULL,
  `name` varchar(200) NOT NULL UNIQUE,
  `description` varchar(200) DEFAULT NULL UNIQUE,
  `start_date` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `end_date` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `venue` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`event_id`),
  FOREIGN KEY (`admin_id`) REFERENCES `users`(`user_id`),

  CONSTRAINT chk_event_dates CHECK (start_date <= end_date)
);

CREATE TABLE IF NOT EXISTS `students` (
  `student_number` int NOT NULL,
  `first_name` VARCHAR(50) NOT NULL,
  `middle_name` VARCHAR(50),
  `surname` VARCHAR(50) NOT NULL,
  `email` VARCHAR(254) NOT NULL,
  `year_level` int DEFAULT NULL,
  `section` int DEFAULT NULL,
  PRIMARY KEY (`student_number`)
);

CREATE TABLE IF NOT EXISTS `student_registrations` (
  `token` CHAR(64),
  `event_id` int NOT null,
  `student_number` int NOT NULL,
  `attendance_date` timestamp DEFAULT NULL,
  FOREIGN KEY (`student_number`) REFERENCES `students`(`student_number`) ON DELETE CASCADE,
  FOREIGN KEY (`event_id`) REFERENCES `events`(`event_id`) ON DELETE CASCADE,
  CONSTRAINT `unique_event_attendee` UNIQUE (`event_id`, `student_number`),
  PRIMARY KEY (`token`)
);

