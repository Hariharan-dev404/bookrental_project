# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in PageLoft, please do not open a public GitHub issue. Instead, report it privately to the repository maintainer with:

- A description of the vulnerability and its potential impact.
- Steps to reproduce the issue.
- Any relevant logs or configuration details (with secrets redacted).

## Security Practices

- Never commit `.env` files, database passwords, SMTP passwords, JWT secrets, or payment proofs.
- Keep `APP_SEED_ENABLED=false` in production environments.
- All admin endpoints are protected on the backend via Spring Security role checks (`ROLE_ADMIN`).
- UPI deep-link payments are always created with `PENDING` status and require manual admin verification.
