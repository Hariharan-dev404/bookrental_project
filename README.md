# PageLoft – Online Bookstore and Book Rental Management System

PageLoft is a full-stack online bookstore and book rental management platform built with **Spring Boot 3**, **MySQL**, and **React (Vite)**. Customers can browse books by genre, purchase copies, or rent books with a refundable security deposit using UPI Deep Link payments, while administrators manage inventory, verify payments, track deliveries, and process rental returns and deposit refunds.

## Features

- **Authentication & Authorization:** JWT-based authentication supporting login by username or email, registration, password reset OTP, and backend role-based access control (`ADMIN` / `USER`).
- **Book Catalog & Search:** Browse by genre (`Fiction`, `Romance`, `Fantasy`, `Mystery`, `Thriller`, `Self-Help`, `Science`, `Technology`, `Education`, `History`), search by title or author, and view stock availability.
- **Book Purchase (`BUY`):** Select quantity, calculate total (`Price × Quantity`), pay via UPI Deep Link / QR code, and upload payment proof for admin verification.
- **Book Rental (`RENT`):** Select rental duration (`7`, `14`, or `30` days), view rental fee + refundable security deposit, track expected return date, and manage returns.
- **UPI Deep Link & QR Payment:** Generates `upi://pay?pa=...&pn=...&am=...&cu=INR` deep links and dynamic QR codes. Payments remain `PENDING` until manually verified by an admin.
- **Admin Dashboard:** View statistics, add/edit/delete books, manage users, verify/reject payments, update tracking IDs, confirm rental returns, and process deposit refunds.
- **SMTP Email Notifications:** Sends order confirmations to customers and new-order alerts to the configured admin email.

## Technology Stack

- **Frontend:** React 18, React Router DOM 6, Axios, Lucide React, Vite 5
- **Backend:** Java 17+, Spring Boot 3.3.5, Spring Security, Spring Data JPA, JJWT, Spring Mail
- **Database:** MySQL 8

## Quick Start

See [docs/SETUP.md](docs/SETUP.md) for full installation, environment configuration, database setup, and development seeder instructions, and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system architecture and API overview.

1. Copy `.env.example` to `.env` and configure your MySQL, JWT, SMTP, and UPI variables.
2. Start the backend:
   ```bash
   cd pageloft/backend
   mvn spring-boot:run
   ```
3. Start the frontend:
   ```bash
   cd pageloft/frontend
   npm install
   npm run dev
   ```
