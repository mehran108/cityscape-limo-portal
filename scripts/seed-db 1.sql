-- Tailor-App Database Seed Script
-- Creates test users for QA

CREATE TABLE IF NOT EXISTS `user` (
  `id` VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  `name` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'user',
  `email` VARCHAR(255) UNIQUE NOT NULL,
  `phone` VARCHAR(20),
  `address` VARCHAR(500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admin QA user (insert only if no row with this email exists)
INSERT INTO `user` (name, role, email, phone, address)
SELECT 'QA Tester', 'admin', 'qa@tailor.app', '+1-555-0101', '1 QA Street, Test City, TC 00001'
WHERE NOT EXISTS (
  SELECT 1 FROM `user` WHERE `email` = 'qa@tailor.app'
);

-- Customer test user (insert only if no row with this email exists)
INSERT INTO `user` (name, role, email, phone, address)
SELECT 'Test Customer', 'customer', 'customer@tailor.app', '+1-555-0102', '2 Customer Ave, Test City, TC 00002'
WHERE NOT EXISTS (
  SELECT 1 FROM `user` WHERE `email` = 'customer@tailor.app'
);

CREATE TABLE IF NOT EXISTS `tailor_customer` (
  `id` VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  `name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20),
  `address` VARCHAR(500),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample tailor customer (insert only if no row with this name+phone exists)
INSERT INTO `tailor_customer` (name, phone, address)
SELECT 'QA Test Tailor', '+1-555-0100', '123 Test Street, Test City, TC 12345'
WHERE NOT EXISTS (
  SELECT 1 FROM `tailor_customer` WHERE `name` = 'QA Test Tailor' AND `phone` = '+1-555-0100'
);
