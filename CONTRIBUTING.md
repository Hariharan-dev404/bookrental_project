# Contributing to PageLoft

1. Fork the repository and create a feature branch from `main`.
2. Copy `.env.example` to `.env` and configure your local environment.
3. Follow existing code conventions:
   - Backend: Java 17+, Spring Boot 3, Spring Data JPA.
   - Frontend: React 18, Vite.
4. Never commit secrets, `.env` files, `node_modules/`, `target/`, or uploaded payment screenshots.
5. Verify both `npm run build` (frontend) and `mvn compile` (backend) pass before opening a pull request.
