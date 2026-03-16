# Ederaxy Frontend

Next.js 15 + Tailwind CSS + TypeScript.

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Copy and fill environment variables
cp .env.local.example .env.local

# 3. Start dev server (requires backend running on port 4000)
npm run dev
```

App runs on http://localhost:3000

## Stack
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Zustand (auth state)
- React Hook Form + Zod (forms)
- Axios (API client with auto token refresh)
- next-themes (dark/light mode)
- Recharts (dashboard charts)
