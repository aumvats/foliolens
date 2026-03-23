# Builder Agent Notes

## Build Status
- npm run build: **PASS**
- Pages built: `/` (landing/analyzer), `/auth`, `/dashboard`, `/pricing`, `/settings`, `/report/[id]`
- API routes built: `/api/analyze`, `/api/enrich/[symbol]`, `/api/rates`, `/api/portfolios`, `/api/portfolios/[id]`, `/api/reports`, `/api/reports/[id]`
- Core feature working: **YES** — end-to-end analysis flow (input → parse → API fetch → compute weights → chart rendering)

## Deferred / Skipped
- **Batch analysis** — v2 per spec (Advisor tier feature)
- **CSV / brokerage import** — v2 per spec
- **White-label PDF reports** — v2 per spec
- **Portfolio comparison mode** — v2 per spec
- **Stripe integration** — not in spec for v1; plan column hardcoded as `'free'` for all users
- **Supabase migrations** — schema SQL is in IMPLEMENTATION-PLAN.md; needs to be run manually after Supabase project creation
- **Pre-warming cache** — top 100 tickers cache warming cron not implemented (would need Vercel Cron or similar)

## Known Issues
- **Proxy (middleware) deprecation:** Next.js 16 renamed `middleware.ts` to `proxy.ts` — adapted accordingly. The `@supabase/ssr` middleware pattern works but may need updates as Next.js 16 proxy API stabilizes.
- **Plan enforcement:** All users currently operate as `'free'` tier. PDF export shows upgrade modal. Plan-gated features (save portfolios, currency selector) are structurally ready but plan state is not wired to a database `profiles` table.
- **Auth page:** Uses Suspense boundary to wrap `useSearchParams()` — required by Next.js 16 static generation.

## API Status
- **FMP (Financial Modeling Prep):** Ready — requires `FMP_API_KEY` env var. Error handling + 24h cache in place.
- **Alpha Vantage:** Ready — requires `ALPHA_VANTAGE_API_KEY` env var. Token bucket rate limiter (4 req/min) + 4h cache. Falls back gracefully.
- **Frankfurter:** Ready — no API key needed. 1h cache. Falls back to USD display on failure.
- **Supabase:** Ready — requires `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Auth + portfolio CRUD + report sharing all wired.

## Architecture Notes
- **Next.js 16.2.1** with App Router + Turbopack
- **Tailwind CSS v4** — design tokens configured via `@theme inline` in `globals.css` (not `tailwind.config.ts`)
- **Recharts 3.x** — PieChart (sector), BarChart horizontal (geography), RadialBarChart (market cap)
- **Client-side PDF** — jsPDF + html2canvas with dynamic imports for code splitting
- All external API calls go through server-side API routes — no API keys exposed to client
