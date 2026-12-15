# PageLoft Architecture

## System Overview

- **Frontend (`pageloft/frontend`):** Single-page React application communicating with the backend REST API via Axios (`/api/*`) with JWT Bearer authentication.
- **Backend (`pageloft/backend`):** Spring Boot 3 REST API with Spring Security (stateless JWT), Spring Data JPA (MySQL), and JavaMailSender (SMTP).
- **Database (`pageloft/database`):** MySQL 8 with `users`, `books`, and `orders` tables.

## Key API Endpoints

- `POST /api/auth/register` – Register a new customer account
- `POST /api/auth/login` – Authenticate by username or email
- `GET /api/books` – List/search books
- `POST /api/orders` – Create a `BUY` or `RENT` order with UPI transaction ID and screenshot (`PENDING` verification)
- `GET /api/orders` – List authenticated user's orders
- `GET /api/admin/dashboard` – Admin statistics (`ROLE_ADMIN`)
- `GET /api/admin/orders` – List all orders (`ROLE_ADMIN`)
- `POST /api/admin/orders/{id}/verify-payment` – Approve payment (`ROLE_ADMIN`)
- `POST /api/admin/orders/{id}/reject-payment` – Reject payment (`ROLE_ADMIN`)
- `POST /api/admin/orders/{id}/confirm-return` – Confirm rental return (`ROLE_ADMIN`)
- `POST /api/admin/orders/{id}/refund` – Mark refundable deposit as refunded (`ROLE_ADMIN`)
