# Fundraising SaaS Portal

A modern fundraising platform similar to NextLevelChesed / campaign donation platforms.

## Project Structure

```
backend/     Node.js + Express + Prisma + SQL Server
frontend/    React + Vite + Tailwind CSS
```

## Quick Start

### 1. SQL Server

Create database:

```sql
CREATE DATABASE FundraisingPortal;
```

Or use Docker:

```bash
docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourStrongPassword123" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL, JWT_SECRET, Stripe keys

npm install
npx prisma generate
npx prisma migrate dev --name init
node prisma/seed.js
npm run dev
```

API: `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App: `http://localhost:5173`

### 4. Stripe Webhooks (Local)

```bash
stripe listen --forward-to localhost:5000/api/stripe/webhook
```

Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET` in `backend/.env`.

## Seed Accounts

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@example.com | Admin123! |
| Fundraiser | fundraiser@example.com | Fundraiser123! |

## Sample Campaigns

- http://localhost:5173/campaign/help-friedman-family
- http://localhost:5173/campaign/new-community-center

## Features

- JWT authentication with role-based access (Super Admin, Org Admin)
- Full campaign CRUD with theme customization
- Public donation pages with unique URLs
- Stripe Checkout integration with webhooks
- Manual/offline donation recording
- Image uploads (local storage, S3-ready architecture)
- Dashboard analytics
- Donation export (CSV)
- Mobile-responsive modern UI

## User Roles

1. **Super Admin** — All organizations, campaigns, donations
2. **Org Admin / Fundraiser** — Own organization's campaigns and donations
3. **Donor** — No login; donates via public campaign page

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Frontend | React, Vite, Tailwind CSS |
| Database | Microsoft SQL Server |
| ORM | Prisma (sqlserver provider) |
| Auth | JWT + bcrypt |
| Payments | Stripe Checkout |
| Validation | Zod |
