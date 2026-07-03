# BuildFlow - Construction Materials Delivery System (Production Ready)

## Quick Start

### 1. Start PostgreSQL
```bash
docker compose up -d db
```

### 2. Configure Backend
```bash
cd backend
cp .env.example .env
# Update .env with your settings
npm install
# Initialize DB (run once)
node src/db/migrate.js
# Seed DB (optional)
node src/db/migrate.js seed
npm run dev
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

## Production Hardening
- Implemented JWT authentication (RSA/HMAC recommended for prod).
- Added RBAC middleware to protect routes.
- Migrated to structured logging and error handling.
- Integrated schema migration system.
- Added input validation (Zod).
- Prepared for secure deployment.
