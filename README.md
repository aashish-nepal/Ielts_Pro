# Bandora — AI-Powered IELTS Preparation

Practice Listening, Reading, Writing, and Speaking with an AI examiner. Get
instant AI-estimated band scores, detailed feedback, and a personalized study
plan. Not affiliated with IDP, the British Council, or Cambridge Assessment
English — all scores are AI estimates for preparation purposes.

The brand name lives in one place (`src/config/site.ts`) so it can be renamed
without a find/replace across the codebase.

## Features

- **Auth** — email/password + Google OAuth (Auth.js v5), email verification,
  password reset, account deletion.
- **Onboarding** — 5-step wizard that seeds a personalized study plan.
- **Dashboard** — band summary, skill breakdown, streak/XP, today's plan.
- **Reading & Listening** — a shared, DB-driven question engine supporting all
  12 official IELTS question types; timer, flagging, navigator, autosave.
- **Writing** — Task 1/2 editor with autosave and an AI examiner that scores
  all four writing criteria, plus a guided sentence-rewrite improvement loop.
- **Speaking** — a 3-part AI examiner (mic recording, live browser
  transcription, prep + speaking timers) scored on all four speaking criteria.
- **Vocabulary** — spaced-repetition flashcards.
- **Grammar** — short lessons by category.
- **Progress analytics** — per-skill band trend charts and weekly study time.
- **Gamification** — XP, streaks, achievements, a global leaderboard.
- **AI coach** — a chat coach grounded in the student's own data.
- **Study plan** — daily/weekly view with complete/skip/reschedule.
- **Payments** — Stripe subscriptions behind a `PaymentProvider` abstraction
  (checkout, billing portal, webhook-verified subscription sync).
- **Admin** — user management (search/suspend), content publish/unpublish,
  platform overview (users, revenue, AI cost).
- **Referrals** — shareable referral links with bonus XP for both sides.
- **SEO** — ~20 landing pages, blog, sitemap.xml, robots.txt, structured data.
- **Band calculator**, **university requirements search**, **Nepal guide**.

## Tech stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- **Styling:** Tailwind CSS v4 + shadcn/ui (Radix) + lucide-react
- **Database:** PostgreSQL + Prisma 7 (driver adapters — see `prisma.config.ts`)
- **Auth:** Auth.js (NextAuth) v5
- **AI:** Anthropic Claude (`@anthropic-ai/sdk`) behind an `AIProvider`
  abstraction (`src/services/ai`) — structured output via Zod schemas
- **Payments:** Stripe behind a `PaymentProvider` abstraction (`src/services/payments`)
- **Email:** Resend behind an `EmailProvider` abstraction (`src/services/email`),
  falls back to console logging in dev when no API key is set
- **Storage:** local filesystem behind a `StorageProvider` abstraction
  (`src/services/storage`) — swap in S3/Blob for production
- **Charts:** Recharts, using a CVD-validated categorical palette
- **Testing:** Vitest

## Architecture

```
src/
  app/            route groups: (marketing), (auth), (app), (admin), api/
  components/     shared UI (shadcn primitives, layout, marketing)
  features/       feature-scoped components, grouped by domain
  server/         actions/ (mutations), db/queries/ (reads), auth/
  services/       provider abstractions: ai, payments, email, storage, speech
  lib/            pure business logic (band calc, scoring, gamification, SRS)
  config/         site.ts (brand), pricing.ts (plans — no hard-coded prices)
prisma/
  schema.prisma   full data model
  seed.ts         original, hand-authored practice content
```

Server actions are the only way client components mutate data; DB queries are
centralized under `src/server/db/queries` and reused across pages. AI, payment,
email, and storage providers are all interfaces with a swappable concrete
implementation — never called directly from a route/component.

## Installation

```bash
npm install
```

## Environment variables

Copy `.env.example` to `.env` and fill in what you need. Everything the app
touches has a graceful "not configured" fallback in dev (email logs to the
console, AI calls return a clear "unavailable" error, storage writes locally)
except the database, which is required.

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AUTH_SECRET` | Yes | `openssl rand -base64 32` |
| `AUTH_URL` / `NEXT_PUBLIC_APP_URL` | Yes | `http://localhost:3000` in dev |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | No | Enables "Continue with Google" |
| `ANTHROPIC_API_KEY` | No | Required for AI writing/speaking/coach features (default provider) |
| `AI_WRITING_MODEL` / `AI_SPEAKING_MODEL` / `AI_COACH_MODEL` | No | Default to `claude-opus-5` |
| `AI_CONTENT_MODEL` | No | Default to `claude-sonnet-5` — used by the daily vocabulary/grammar content cron |
| `AI_PROVIDER` | No | Set to `gemini` to run all AI features on Gemini's free tier instead of Claude |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | No | Required only when `AI_PROVIDER=gemini`. Model defaults to `gemini-3.6-flash` |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `STRIPE_PRICE_ID_PRO_*` | No | Required for checkout/billing |
| `RESEND_API_KEY` / `EMAIL_FROM` | No | Falls back to console logging |
| `CRON_SECRET` | No | Bearer token required on `/api/cron/*` routes when set — leave unset for local testing |

## Database setup

```bash
createdb bandora_dev                 # or point DATABASE_URL at an existing DB
npm run db:migrate                   # applies prisma/migrations
npm run db:seed                      # original reading/listening/writing/
                                      # speaking/vocab/grammar/blog content
```

`npm run db:studio` opens Prisma Studio to browse data.

**To access `/admin`:** promote a user to admin after registering, e.g. via
Prisma Studio or `psql`: `UPDATE "User" SET role = 'ADMIN' WHERE email = '...'`.

## Development

```bash
npm run dev          # start the dev server (Turbopack)
npm run lint          # ESLint
npm run test          # Vitest (band calculation, spaced repetition, etc.)
npm run build          # production build (also type-checks)
```

## AI configuration

`src/services/ai` defines the `AIProvider` interface
(`evaluateWriting`, `evaluateSpeaking`, `evaluateRewrite`, `chatWithCoach`) and
an Anthropic implementation using Claude's structured-output mode (Zod schema
→ `output_config.format`) so responses are validated before they ever reach
the UI. Free-tier usage caps live in `src/config/pricing.ts` and are enforced
server-side in `src/lib/ai-usage.ts`, with every call recorded to the
`AIUsage` table for cost visibility in `/admin`.

Speaking transcription runs client-side via the browser's Web Speech API
(`src/hooks/use-speech-recorder.ts`) for now; `src/services/speech` defines
the server-side `SpeechProvider` interface to drop in Whisper/Deepgram/etc.
later without changing call sites.

## Payment configuration

`src/services/payments` defines the `PaymentProvider` interface and a Stripe
implementation. Subscription state is only ever written from a
signature-verified webhook (`src/app/api/webhooks/stripe/route.ts`) — never
trusted from the client. To test locally:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Deployment

Designed for Vercel + a managed Postgres instance (Neon, Supabase, RDS, etc.).
Run `npm run db:migrate` (or `prisma migrate deploy` in CI) against the
production database before the first deploy, set every environment variable
above in the hosting provider, and point the Stripe webhook at the deployed
`/api/webhooks/stripe` URL.
