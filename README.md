# Amex Platinum Analyzer

MVP web app that turns an Amex Platinum annual export (.xlsx/.xls/.csv) into a
benefits + points dashboard:

- Detects the date range from your file and scopes every metric to it
- Matches transactions to Platinum benefits (merchant + category rules)
- Flags likely-missed benefits with no matching activity
- Estimates Membership Rewards points and shows three valuation modes
- Confirms / rejects low-confidence matches from the Needs Review tab

## Stack

- Next.js 15 (app router) + TypeScript
- Tailwind 4
- Prisma 6 + PostgreSQL 16
- `xlsx` (SheetJS) for parsing
- Custom email/password auth (bcrypt + `jose` JWT in an httpOnly cookie)
- Recharts for charts

## Local setup

Requirements: Node 20+, npm, Docker (for Postgres).

```bash
# 1. install deps
npm install

# 2. start Postgres
docker compose up -d

# 3. env
cp .env.example .env.local
# generate a JWT_SECRET:
#   openssl rand -base64 32
# then paste it into .env.local

# 4. migrate + seed (creates the demo account + imports the sample xlsx)
npm run prisma:migrate
npm run db:seed

# 5. dev
npm run dev
# open http://localhost:3005
```

### Demo account (created by seed)

- email: `demo@amex-analyzer.local`
- password: `demo1234!`

The seeded report is built from `samples/activity-2025-sample.xlsx` (the real
file that shipped with this MVP). Expect 791 transactions spanning Jan 1 – Dec
31, 2025 with about \$43,315 in net spend.

## Where to change things

All configuration that should be easy to edit lives in clearly-marked files:

| What                              | File                                                   |
| --------------------------------- | ------------------------------------------------------ |
| Benefit rules (add / edit / disable)  | `src/lib/benefits/plans/us_consumer_platinum_2025.ts` |
| New plan year (e.g., 2026 changes) | `src/lib/benefits/plans/us_consumer_platinum_2026.ts` |
| Plan registry / default plan id   | `src/lib/benefits/plans/index.ts`                      |
| MR points multipliers             | `src/lib/points/rules.ts`                              |
| Points-per-dollar base + exclusions | `src/lib/points/rules.ts`                              |
| Cents-per-point valuation presets | `src/lib/valuation/presets.ts`                         |
| Merchant normalization (strip prefixes, etc.) | `src/lib/parse/normalize.ts`              |

Each file starts with a `// EDIT HERE` banner so they're easy to find.

## Data model

| Model              | Purpose                                                         |
| ------------------ | --------------------------------------------------------------- |
| `User`             | Auth identity                                                   |
| `UploadedFile`     | Metadata for an upload, with a storage path                     |
| `AnalysisReport`   | One report per file; snapshots plan + cpp used                  |
| `Transaction`      | Normalized row: merchant, amount, category, tags, points       |
| `BenefitMatch`     | One per (benefit, period); matches tx ids + amount + confidence |
| `ValuationProfile` | Per-user cpp overrides and active plan id                        |

Reports are **scoped to the logged-in user** — every read path filters by
`userId`. A fresh user cannot load another user's report by guessing an id.

## API surface

| Route                                           | Method | Notes                             |
| ----------------------------------------------- | ------ | --------------------------------- |
| `/api/auth/signup`                              | POST   | `{ email, password }`             |
| `/api/auth/login`                               | POST   | sets session cookie               |
| `/api/auth/logout`                              | POST   | clears session cookie             |
| `/api/upload`                                   | POST   | multipart → `{ fileId, preview }` |
| `/api/reports`                                  | POST   | `{ fileId, planId?, columnMap? }` → `{ reportId }` |
| `/api/reports/[id]/export`                      | GET    | CSV of tagged transactions        |
| `/api/reports/[id]/benefit-matches`             | PATCH  | `{ matchId, status }` to confirm/reject |
| `/api/settings`                                 | PUT    | cpp + active plan id              |

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, **Import** the repo.
3. In the project's **Storage** tab:
   - Create a **Postgres** database (Neon is the default option) → this injects
     `DATABASE_URL`, `POSTGRES_URL`, and related vars automatically.
   - Create a **Blob** store → this injects `BLOB_READ_WRITE_TOKEN`
     automatically. Uploads will be written to Vercel Blob in production and to
     local disk in dev.
4. Set these project env vars (only JWT_SECRET and APP_URL need to be added manually):
   - `JWT_SECRET` — 32+ chars from `openssl rand -base64 32`
   - `APP_URL` — e.g. `https://amex-analyzer.vercel.app`
5. Run `npx prisma migrate deploy` against the hosted DB once (from your
   laptop, with `DATABASE_URL` pointed at the Vercel Postgres connection string).
6. Optional: run `npm run db:seed` with `DATABASE_URL` pointed at the hosted DB
   to create the demo account + demo report.

### Storage details

`src/lib/storage.ts` is a hybrid:

- If `BLOB_READ_WRITE_TOKEN` is present (Vercel prod) → uses Vercel Blob.
- Otherwise (local dev) → writes to `./uploads/<userId>/<fileId>.xlsx`.

If you ever want to move off Vercel Blob, everything else stays the same —
only the three functions in `storage.ts` change.

## Privacy

- Session cookies are httpOnly + sameSite=lax.
- Every report route enforces ownership; the API returns 404 on other users' ids.
- Uploaded files live under your account id and are scoped by `userId` in DB.
- Passwords are hashed with bcrypt (cost 10).

## Deferred (spec nice-to-haves, not in v1)

- PDF export
- Upload-to-upload comparison
- OAuth providers
- Cloud file storage (see TODO above)
