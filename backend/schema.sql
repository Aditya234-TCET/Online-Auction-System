-- BidVault Auction System Schema
-- Run this in your MySQL environment before starting the backend

CREATE DATABASE IF NOT EXISTS auction_system;
USE auction_system;

-- Users
CREATE TABLE IF NOT EXISTS User (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    user_name CHAR(20) NOT NULL,
    user_role CHAR(10) NOT NULL DEFAULT 'buyer',
    user_phone_number VARCHAR(15),
    user_email VARCHAR(100) UNIQUE NOT NULL,
    user_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Category
CREATE TABLE IF NOT EXISTS Category (
    cate_id INT AUTO_INCREMENT PRIMARY KEY,
    cate_name VARCHAR(254) NOT NULL
);

-- Product
CREATE TABLE IF NOT EXISTS Product (
    prod_id INT AUTO_INCREMENT PRIMARY KEY,
    prod_name VARCHAR(200) NOT NULL,
    prod_category INT,
    prod_desc TEXT,
    prod_seller INT,
    prod_image VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prod_category) REFERENCES Category(cate_id),
    FOREIGN KEY (prod_seller) REFERENCES User(user_id)
);

-- Auction
CREATE TABLE IF NOT EXISTS Auction (
    auc_id INT AUTO_INCREMENT PRIMARY KEY,
    prod_id INT,
    auc_start DATETIME,
    auc_min_bid DECIMAL(10,2),
    auc_end DATETIME,
    auc_status VARCHAR(20) DEFAULT 'upcoming',
    FOREIGN KEY (prod_id) REFERENCES Product(prod_id)
);

-- Bid
CREATE TABLE IF NOT EXISTS Bid (
    bid_id INT AUTO_INCREMENT PRIMARY KEY,
    auc_id INT,
    user_id INT,
    bid_amount DECIMAL(10,2),
    bid_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (auc_id) REFERENCES Auction(auc_id),
    FOREIGN KEY (user_id) REFERENCES User(user_id)
);

-- Payment
CREATE TABLE IF NOT EXISTS Payment (
    pay_id INT AUTO_INCREMENT PRIMARY KEY,
    auc_id INT,
    user_id INT,
    pay_amount DECIMAL(10,2),
    pay_method VARCHAR(50),
    pay_status VARCHAR(20) DEFAULT 'pending',
    pay_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (auc_id) REFERENCES Auction(auc_id),
    FOREIGN KEY (user_id) REFERENCES User(user_id)
);

-- Seed Categories
INSERT INTO Category (cate_name) VALUES 
  ('Electronics'), ('Art & Collectibles'), ('Jewelry & Watches'),
  ('Vehicles'), ('Real Estate'), ('Fashion'), ('Sports & Memorabilia'), ('Antiques');

-- Seed a demo seller user (password: demo123)
INSERT INTO User (user_name, user_role, user_email, user_password) VALUES
  ('DemoSeller', 'seller', 'demo@bidvault.com', '$2a$10$Qcxn8fHm3.8MmBPyH7fy4.9ZFu4N.jXCG5FJdFDJCO5bFYsb6Qn7S');

-- Seed demo products
INSERT INTO Product (prod_name, prod_category, prod_desc, prod_seller) VALUES
  ('Vintage Rolex Submariner 1965', 3, 'Rare vintage Rolex Submariner in excellent condition. Original bracelet and dial. Box and papers included.', 1),
  ('Tesla Model S Plaid 2023', 4, 'Barely used Tesla Model S Plaid with Full Self-Driving package. Pearl white with black interior.', 1),
  ('Original Banksy Canvas Print', 2, 'Authenticated original Banksy canvas from 2008. Certificate of authenticity included.', 1),
  ('Apple Vision Pro (Sealed)', 1, 'Brand new sealed Apple Vision Pro 256GB. Never opened.', 1),
  ('1960 Fender Stratocaster', 8, 'All-original 1960 Fender Stratocaster in sunburst finish. Matching serial number.', 1);

-- Seed demo auctions
INSERT INTO Auction (prod_id, auc_start, auc_min_bid, auc_end, auc_status) VALUES
  (1, NOW(), 5000.00, DATE_ADD(NOW(), INTERVAL 2 DAY), 'active'),
  (2, NOW(), 80000.00, DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
  (3, NOW(), 15000.00, DATE_ADD(NOW(), INTERVAL 1 DAY), 'active'),
  (4, DATE_ADD(NOW(), INTERVAL 1 DAY), 3500.00, DATE_ADD(NOW(), INTERVAL 6 DAY), 'upcoming'),
  (5, DATE_SUB(NOW(), INTERVAL 10 DAY), 8000.00, DATE_SUB(NOW(), INTERVAL 1 DAY), 'ended');
