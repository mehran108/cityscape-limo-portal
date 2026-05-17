-- Tailor-App Database Seed Script
-- Creates test users for QA

-- Create users table if it doesn't exist (adjust schema as needed for your app)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  `email` VARCHAR(255) UNIQUE NOT NULL,
  `username` VARCHAR(255),
  `password` VARCHAR(255),
  `firstName` VARCHAR(255),
  `lastName` VARCHAR(255),
  `role` VARCHAR(50) DEFAULT 'user',
  `isActive` BOOLEAN DEFAULT TRUE,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert QA test user (plain text for reference; update with hashed password if required)
-- Default password: QaTest@1234
INSERT IGNORE INTO `users` (email, username, password, firstName, lastName, role, isActive)
VALUES (
  'qa@tailor.app',
  'qauser',
  'QaTest@1234',
  'QA',
  'Tester',
  'admin',
  TRUE
);

-- Insert secondary test user for booking/customer flows
INSERT IGNORE INTO `users` (email, username, password, firstName, lastName, role, isActive)
VALUES (
  'customer@tailor.app',
  'customer',
  'Customer@1234',
  'Test',
  'Customer',
  'customer',
  TRUE
);

-- Create tailor_customers table if needed
CREATE TABLE IF NOT EXISTS `tailor_customers` (
  `id` VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255),
  `phone` VARCHAR(20),
  `address` VARCHAR(500),
  `userId` VARCHAR(36),
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample tailor customer
INSERT IGNORE INTO `tailor_customers` (name, email, phone, address)
VALUES (
  'QA Test Tailor',
  'tailor@tailor.app',
  '+1-555-0100',
  '123 Test Street, Test City, TC 12345'
);
