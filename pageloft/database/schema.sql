CREATE DATABASE IF NOT EXISTS book_rental_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE book_rental_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'USER') NOT NULL DEFAULT 'USER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_staff BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reset_otp VARCHAR(255) NULL,
    reset_otp_expiry TIMESTAMP NULL,
    INDEX idx_users_email (email)
);

CREATE TABLE IF NOT EXISTS books (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(200) NOT NULL,
    genre VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    rental_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    description TEXT NOT NULL,
    image VARCHAR(500) NULL,
    image1 VARCHAR(500) NULL,
    image2 VARCHAR(500) NULL,
    image3 VARCHAR(500) NULL,
    image4 VARCHAR(500) NULL,
    image5 VARCHAR(500) NULL,
    status ENUM('AVAILABLE', 'RENTED', 'SOLD') NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_books_genre (genre),
    INDEX idx_books_title (title)
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    book_id BIGINT NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    pincode VARCHAR(20) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    order_type ENUM('BUY', 'RENT') NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    rental_duration INT NULL,
    delivery_date DATE NULL,
    return_date DATE NULL,
    rental_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    deposit_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'UPI',
    payment_status ENUM('PENDING', 'SUCCESS', 'FAILED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    transaction_id VARCHAR(100) NULL,
    payment_screenshot VARCHAR(500) NULL,
    delivery_status ENUM('PENDING', 'SHIPPED') NOT NULL DEFAULT 'PENDING',
    tracking_id VARCHAR(100) NULL,
    refund_status ENUM('PENDING', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    rental_status ENUM('PAYMENT_PENDING', 'CONFIRMED', 'SHIPPED', 'ACTIVE', 'RETURN_PENDING', 'RETURNED', 'REFUND_PENDING', 'COMPLETED') NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_orders_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    INDEX idx_orders_user (user_id),
    INDEX idx_orders_type (order_type),
    INDEX idx_orders_payment_status (payment_status)
);
