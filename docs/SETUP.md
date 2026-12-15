# PageLoft Setup Guide

## Prerequisites

- Java 17+ and Maven 3.9+
- Node.js 18+ and npm
- MySQL 8+

## 1. Environment Configuration

Copy `.env.example` to `.env` at the repository root and fill in your local values:

- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`: MySQL connection settings.
- `JWT_SECRET`: A strong 256-bit secret key.
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL`, `ADMIN_EMAIL`: SMTP settings for order/rental notifications.
- `VITE_UPI_ID`, `VITE_UPI_MERCHANT_NAME`: Merchant UPI ID and display name for UPI Deep Link & QR generation (placed in `pageloft/frontend/.env`).

## 2. Database Setup

MySQL will automatically create `book_rental_db` if `createDatabaseIfNotExist=true` is in `DB_URL`. You can also initialize the schema manually using `pageloft/database/schema.sql`.

## 3. Development Seeder

To seed sample books and development accounts locally, set in your `.env`:

```env
APP_SEED_ENABLED=true
SEED_ADMIN_EMAIL=admin@pageloft.test
SEED_ADMIN_PASSWORD=your_dev_admin_password
SEED_USER_EMAIL=testuser@pageloft.test
SEED_USER_PASSWORD=your_dev_user_password
```

Keep `APP_SEED_ENABLED=false` in production.

## 4. Running Locally

- **Backend:** `cd pageloft/backend && mvn spring-boot:run` (runs on `http://localhost:8080`)
- **Frontend:** `cd pageloft/frontend && npm install && npm run dev` (runs on `http://localhost:5173`)
