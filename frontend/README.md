# Fundraising Portal — Frontend

React + Vite dashboard and public campaign donation pages.

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`

## Environment

```
VITE_API_URL="http://localhost:5000"
VITE_PUBLIC_APP_URL="http://localhost:5173"
```

## Pages

### Dashboard (authenticated)
- `/dashboard` — Analytics overview
- `/dashboard/campaigns` — Campaign list
- `/dashboard/campaigns/new` — Create campaign
- `/dashboard/campaigns/:id` — Edit campaign
- `/dashboard/donations` — Donation history
- `/dashboard/manual-donations` — Record offline donations

### Public
- `/campaign/:slug` — Public donation page
- `/campaign/:slug/success` — Post-payment thank you
- `/campaign/:slug/cancel` — Cancelled checkout

## Tech Stack

- React 19 + Vite
- React Router
- TanStack Query
- Tailwind CSS v4
- React Hook Form + Zod
- Axios
- React Quill (rich text)
- Sonner (toasts)
