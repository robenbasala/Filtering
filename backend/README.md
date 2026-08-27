# Fundraising Portal — Backend API

Node.js + Express API with Prisma ORM and Microsoft SQL Server.

## Prerequisites

- Node.js 18+
- Microsoft SQL Server (local or remote)
- Stripe account (test mode for development)

## SQL Server Setup

1. Install SQL Server (Developer Edition is free) or use Docker:

```bash
docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourStrongPassword123" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest
```

2. Create the database:

```sql
CREATE DATABASE FundraisingPortal;
```

3. Copy environment file and configure:

```bash
cp .env.example .env
```

Update `DATABASE_URL`:

```
DATABASE_URL="sqlserver://localhost:1433;database=FundraisingPortal;user=sa;password=YourStrongPassword123;encrypt=true;trustServerCertificate=true"
```

## SQL Server Notes

Prisma enums are not supported on SQL Server. Role, status, and type fields use `String` columns with values like `SUPER_ADMIN`, `DRAFT`, `PAID`, etc. Validation is enforced in the API layer via Zod schemas.

## Install & Run

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
node prisma/seed.js
npm run dev
```

API runs at `http://localhost:5000`

## Stripe Webhook (Local)

```bash
stripe listen --forward-to localhost:5000/api/stripe/webhook
```

Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET` in `.env`.

## API Endpoints

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | JWT |
| GET | `/api/campaigns` | JWT |
| POST | `/api/campaigns` | JWT |
| GET | `/api/public/campaigns/:slug` | Public |
| POST | `/api/public/campaigns/:slug/create-checkout-session` | Public |
| POST | `/api/stripe/webhook` | Stripe signature |
| POST | `/api/uploads/image` | JWT |

## Seed Accounts

- **Super Admin:** `admin@example.com` / `Admin123!`
- **Fundraiser:** `fundraiser@example.com` / `Fundraiser123!`

## Project Structure

```
src/
  config/       Environment, Prisma, Stripe
  middleware/   Auth, validation, uploads, rate limiting
  routes/       Express route definitions
  controllers/  Request handlers
  services/     Business logic
  schemas/      Zod validation schemas
  utils/        Helpers
prisma/
  schema.prisma SQL Server schema
  seed.js       Sample data
uploads/        Local file storage
```
