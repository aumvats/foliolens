# FolioLens — Implementation Plan

## Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v3 + tailwind-merge + clsx
- **Charts:** Recharts 2.x (PieChart, BarChart, RadialBarChart/donut)
- **Database/Auth:** Supabase (PostgreSQL + Supabase Auth — email/password)
- **PDF Export:** jsPDF + html2canvas (client-side generation, Pro gated)
- **State:** React Context (analysis state) + React Query / SWR for async data
- **APIs:** FMP, Alpha Vantage, Frankfurter
- **Cache:** In-memory Map (server-side, Next.js route handlers)
- **Deployment:** Vercel

## Project Setup
- Package manager: npm
- Init: `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias`
- Key dependencies:
  - `recharts` — charts
  - `@supabase/supabase-js` — auth + db
  - `@supabase/ssr` — Next.js SSR helpers
  - `jspdf html2canvas` — PDF export
  - `lucide-react` — icons
  - `clsx tailwind-merge` — className utilities
  - `next-themes` — not needed (light mode only)

### `.env.example`
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
FMP_API_KEY=
ALPHA_VANTAGE_API_KEY=
# Frankfurter needs no key
```

## Tailwind Config (`tailwind.config.ts`)
```ts
theme: {
  extend: {
    colors: {
      primary:    '#1E40AF',
      accent:     '#2563EB',
      bg:         '#F8FAFC',
      surface:    '#FFFFFF',
      border:     '#E2E8F0',
      'text-primary':   '#0F172A',
      'text-secondary': '#64748B',
      success:    '#10B981',
      error:      '#EF4444',
      warning:    '#F59E0B',
      'input-bg': '#F1F5F9',
      'input-border': '#CBD5E1',
    },
    fontFamily: {
      heading: ['"DM Sans"', 'sans-serif'],
      body:    ['Inter', 'sans-serif'],
      mono:    ['"JetBrains Mono"', 'monospace'],
    },
    borderRadius: {
      sm: '4px', md: '8px', lg: '12px', full: '9999px',
    },
    boxShadow: {
      card:     '0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)',
      dropdown: '0 4px 12px rgba(15,23,42,0.08)',
      modal:    '0 8px 30px rgba(15,23,42,0.12)',
    },
    transitionDuration: {
      fast: '120ms', normal: '200ms', slow: '350ms', chart: '500ms',
    },
    maxWidth: { content: '1120px' },
  }
}
```
Chart color palette: `["#2563EB","#7C3AED","#059669","#D97706","#DC2626","#0891B2","#4F46E5","#CA8A04"]`

## File Structure
```
src/
├── app/
│   ├── layout.tsx                  # Root layout — fonts, metadata, providers
│   ├── page.tsx                    # Landing / Analyzer (public)
│   ├── dashboard/
│   │   └── page.tsx                # Saved portfolios dashboard (auth required)
│   ├── report/
│   │   └── [id]/page.tsx           # Read-only shareable report (public)
│   ├── pricing/
│   │   └── page.tsx                # Pricing page (public)
│   ├── settings/
│   │   └── page.tsx                # Account settings (auth required)
│   ├── auth/
│   │   └── page.tsx                # Sign in / Sign up toggle
│   └── api/
│       ├── analyze/route.ts        # POST — core analysis endpoint
│       ├── enrich/[symbol]/route.ts # GET — Alpha Vantage enrichment
│       ├── rates/route.ts          # GET — Frankfurter exchange rates
│       ├── portfolios/
│       │   ├── route.ts            # GET list, POST create
│       │   └── [id]/route.ts       # PUT update, DELETE remove
│       └── reports/
│           ├── route.ts            # POST create shareable report
│           └── [id]/route.ts       # GET public report by token
├── components/
│   ├── ui/
│   │   ├── Button.tsx              # variant: primary|secondary|ghost, size: sm|md
│   │   ├── Card.tsx                # card-padding:24px, shadow-card, rounded-lg
│   │   ├── Input.tsx               # height:40px, input-bg, focus-ring
│   │   ├── Badge.tsx               # variant: default|warning|error|success
│   │   ├── Toast.tsx               # top-right notification, auto-dismiss 4s
│   │   ├── Modal.tsx               # centered overlay, shadow-modal
│   │   ├── Skeleton.tsx            # shimmer loading placeholder
│   │   └── Tooltip.tsx             # hover info for "—" enrichment fields
│   └── features/
│       ├── PortfolioInput.tsx      # Textarea + parse logic + validate
│       ├── AnalysisView.tsx        # Main dashboard layout after analysis
│       ├── SectorChart.tsx         # Recharts PieChart — sector breakdown
│       ├── GeographyChart.tsx      # Recharts BarChart — country/region HBar
│       ├── MarketCapChart.tsx      # Recharts RadialBarChart donut — cap tiers
│       ├── StockCard.tsx           # Individual position: ticker, name, weight, price, sector
│       ├── ConcentrationAlerts.tsx # Amber (>20%) / red (>35%) warning banners
│       ├── ExportButton.tsx        # PDF export trigger (Pro gated)
│       ├── ShareButton.tsx         # Generate + copy shareable link
│       ├── CurrencySelector.tsx    # Dropdown: USD EUR GBP JPY CAD (Pro)
│       ├── DeltaIndicator.tsx      # "73% → 58% ↓" display component
│       ├── PortfolioCard.tsx       # Dashboard: saved portfolio summary card
│       ├── AnalysisHistory.tsx     # Timeline of snapshots with deltas
│       ├── UpgradeModal.tsx        # Feature gate modal with plan info
│       ├── AuthModal.tsx           # Inline sign-in/up modal
│       └── PricingTable.tsx        # Feature matrix for pricing page
├── lib/
│   ├── api/
│   │   ├── fmp.ts                  # FMP client — fetchProfile(symbol), cache
│   │   ├── alphavantage.ts         # AV client — fetchOverview(symbol), queue
│   │   └── frankfurter.ts          # FX client — fetchRates(base)
│   ├── analysis.ts                 # parseInput, computeWeights, groupBySector/Geo/Cap
│   ├── cache.ts                    # In-memory Map cache with TTL helpers
│   ├── rateLimit.ts                # AV token bucket (4 req/min)
│   ├── supabase/
│   │   ├── client.ts               # Browser Supabase client
│   │   ├── server.ts               # Server Supabase client (SSR)
│   │   └── middleware.ts           # Auth session refresh
│   ├── pdf.ts                      # generatePDF(analysisData) → Blob
│   └── utils.ts                    # cn(), formatCurrency(), formatPct(), capTier()
├── context/
│   └── AnalysisContext.tsx         # Analysis state: holdings, results, loading
├── types/
│   └── index.ts                    # Holding, TickerProfile, PortfolioAnalysis, etc.
└── middleware.ts                   # Protect /dashboard, /settings routes
```

## Pages & Routes (Build Priority Order)

### 1. Landing / Analyzer `/` (public)
- Hero: "See What You Actually Own" (h1, 28px, DM Sans 700)
- Subtitle: 2-line value prop
- `PortfolioInput` component (large textarea, 40px min-height, placeholder: `AAPL 50, MSFT 30, GOOGL 20, JPM 40...`)
- "Analyze" button (primary, 36px height)
- Below fold: product explanation, sample chart screenshots, social proof
- After analysis: `AnalysisView` renders in-place (no page navigation)
- Anonymous rate limit: 3 analyses/day tracked in localStorage (`flio_count`, `flio_date`)
- Save prompt banner: "Track how your exposure changes over time →"

### 2. Auth `/auth` (public)
- Toggle between Sign In / Sign Up
- Email + password form
- Error states: "Invalid credentials", "Email already in use"
- Redirect to `/dashboard` on success or back to origin

### 3. Dashboard `/dashboard` (auth required)
- List of saved portfolio cards (`PortfolioCard`)
- Each card: portfolio name, ticker count, last analyzed date, top sector
- "New Analysis" button → navigates to `/`
- "Re-Analyze" per card → triggers fresh data fetch + delta computation
- Shows `AnalysisHistory` with snapshots and deltas

### 4. Report `/report/[id]` (public)
- Read-only view of a specific analysis snapshot
- Same charts as `AnalysisView` but no edit controls
- "Create your own analysis →" CTA
- Expired reports: friendly "This report has expired" message

### 5. Pricing `/pricing` (public)
- `PricingTable` component — Free / Pro ($9) / Advisor ($29)
- Feature comparison matrix with checkmarks
- CTA buttons per plan

### 6. Settings `/settings` (auth required)
- Profile section: email display, password change
- Currency preference: USD EUR GBP JPY CAD selector
- Saved portfolios management: list with delete option
- Account deletion with confirmation

## Components Inventory

### `PortfolioInput`
- Props: `onAnalyze(holdings: Holding[])`, `initialValue?: string`, `isLoading: boolean`
- Parses: comma-separated, newline-separated, tab-separated
- Regex: `([A-Z]{1,5})\s+(\d+(?:\.\d+)?)`
- Validates: extracts valid pairs, marks unknowns as "Not found" post-fetch
- Error display: inline under textarea

### `AnalysisView`
- Props: `analysis: PortfolioAnalysis`, `onSave?()`, `onExport?()`, `onShare?()`
- Layout: 2-col grid (charts left, stock cards right) → single col on mobile
- Contains: `SectorChart`, `GeographyChart`, `MarketCapChart`, `ConcentrationAlerts`, `StockCard[]`

### `SectorChart`
- Props: `data: {sector: string, weight: number}[]`
- Recharts `PieChart` + `Tooltip` (shows sector name + %)
- Animation: 500ms cubic-bezier(0.34, 1.56, 0.64, 1)
- Click sector → filters stock cards below

### `GeographyChart`
- Props: `data: {country: string, weight: number}[]`
- Recharts `BarChart` horizontal — sorted descending by weight
- Color: single accent blue

### `MarketCapChart`
- Props: `data: {tier: 'Mega'|'Large'|'Mid'|'Small', weight: number}[]`
- Recharts `RadialBarChart` (donut variant)
- Tiers: Mega >$200B, Large $10-200B, Mid $2-10B, Small <$2B

### `StockCard`
- Props: `holding: Holding & TickerProfile`, `weight: number`, `currency: string`
- Displays: ticker (mono font), company name, sector, weight%, market value
- Enrichment fields (PE, beta, yield) from Alpha Vantage — show "—" + tooltip if unavailable
- Border-left color coded by concentration: normal=border, amber=warning, red=error

### `ConcentrationAlerts`
- Props: `positions: {ticker: string, weight: number}[]`
- Renders amber badge for positions 20-35%, red badge for >35%

### `ExportButton`
- Props: `analysis: PortfolioAnalysis`, `plan: 'free'|'pro'|'advisor'`
- Free: shows `UpgradeModal` on click
- Pro+: triggers `generatePDF()` → downloads file

### `ShareButton`
- Props: `analysisId: string`
- Calls `POST /api/reports` → gets public token → copies `report/{id}` URL to clipboard
- Toast: "Link copied to clipboard"

### `CurrencySelector`
- Props: `value: string`, `onChange(currency: string)`
- Options: USD, EUR, GBP, JPY, CAD
- Pro gated — shows upgrade prompt if free

### `DeltaIndicator`
- Props: `previous: number`, `current: number`, `unit?: string`
- Renders: "68% → 72% ↑ +4pp" in green/red

### `UpgradeModal`
- Props: `feature: string`, `requiredPlan: 'pro'|'advisor'`, `onClose()`
- Shows feature description + plan price + upgrade CTA

### `AuthModal`
- Props: `onSuccess()`, `onClose()`
- Wraps sign-in form in a modal overlay

## API Integration Plan

### FMP (Primary) — `src/lib/api/fmp.ts`
- Base URL: `https://financialmodelingprep.com/api/v3`
- Endpoint: `GET /profile/{symbol}?apikey={FMP_API_KEY}`
- Auth: query param `apikey`
- Returns: `[{symbol, companyName, sector, industry, country, mktCap, price, currency, exchange}]`
- Rate limit: 250 req/day → aggressive cache, 24h TTL, in-memory Map
- Error handling: HTTP 429 → fallback to Alpha Vantage; HTTP 4xx → mark ticker as "Not found"
- Batch strategy: parallel fetch with `Promise.all()` for all tickers in one request cycle

### Alpha Vantage (Enrichment) — `src/lib/api/alphavantage.ts`
- Base URL: `https://www.alphavantage.co/query`
- Endpoint: `GET ?function=OVERVIEW&symbol={symbol}&apikey={AV_API_KEY}`
- Returns: `{Symbol, Sector, Country, MarketCapitalization, PERatio, ForwardPE, DividendYield, Beta, 52WeekHigh, 52WeekLow, EPS}`
- Rate limit: 5 req/min — token bucket at 4 req/min in `src/lib/rateLimit.ts`; if queue >30s, return null
- Cache: 4h TTL in-memory Map
- Fields shown in UI: PE ratio, Forward PE, dividend yield, beta, 52wk high/low
- Failure: all enrichment fields show "—" with tooltip "Additional metrics temporarily unavailable"

### Frankfurter (Currency) — `src/lib/api/frankfurter.ts`
- Base URL: `https://api.frankfurter.app`
- Endpoint: `GET /latest?base=USD&symbols=EUR,GBP,JPY,CAD`
- Auth: none
- Cache: 1h TTL
- Failure: banner "Currency conversion unavailable — showing USD values". Percentage calcs unaffected.

## Data Flow

### Analysis Flow
1. User submits input → `parseInput()` in `src/lib/analysis.ts` → `Holding[]` `{ticker, shares}`
2. Client sends `POST /api/analyze` with `{holdings, currency}`
3. API route: for each ticker, check cache → if miss, call `fetchFMPProfile()`
4. API route: calculates `weight = (shares × price) / totalPortfolioValue`
5. API route: groups by sector, country, cap tier
6. API route: returns `PortfolioAnalysis` JSON
7. Client renders charts via `AnalysisContext`
8. Async: enrichment data fetched per position via `GET /api/enrich/{symbol}` (non-blocking)
9. localStorage: `flio_last_analysis` = serialized `PortfolioAnalysis` (anonymous users)

### Save/Auth Flow
1. User clicks "Save" → if not logged in, `AuthModal` appears
2. After auth: `POST /api/portfolios` with `{name, holdings, latestAnalysis}`
3. Supabase insert to `portfolios` + `analyses` tables
4. Dashboard loads from `GET /api/portfolios` → Supabase query by `user_id`

### Share Flow
1. `POST /api/reports` → creates `reports` row with UUID token, `expires_at = now + 7 days`
2. Returns URL: `/report/{uuid}`
3. Public visitor hits `/report/[id]` → `GET /api/reports/{id}` → fetch + validate expiry

### Export Flow
1. `ExportButton` calls `generatePDF(analysis)` from `src/lib/pdf.ts`
2. Uses `html2canvas` to capture the `AnalysisView` DOM → `jsPDF` to wrap in PDF
3. Triggers browser download: `FolioLens-Analysis-{date}.pdf`

## Supabase Schema

```sql
-- portfolios table
create table portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null default 'My Portfolio',
  holdings jsonb not null, -- [{ticker, shares}]
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- analyses table (snapshots)
create table analyses (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid references portfolios(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  snapshot jsonb not null, -- full PortfolioAnalysis result
  created_at timestamptz default now()
);

-- reports table (shareable links)
create table reports (
  id uuid primary key default gen_random_uuid(),
  analysis_id uuid references analyses(id) on delete cascade,
  user_id uuid references auth.users(id),
  snapshot jsonb not null, -- cached copy of analysis for public access
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- RLS policies
alter table portfolios enable row level security;
alter table analyses enable row level security;
-- reports: public read by id, auth write
```

## TypeScript Types (`src/types/index.ts`)

```ts
type Holding = { ticker: string; shares: number }
type Plan = 'free' | 'pro' | 'advisor'
type CapTier = 'Mega' | 'Large' | 'Mid' | 'Small'

type TickerProfile = {
  symbol: string; companyName: string; sector: string; industry: string
  country: string; mktCap: number; price: number; currency: string
  pe?: number; forwardPe?: number; dividendYield?: number; beta?: number
  weekHigh52?: number; weekLow52?: number
}

type PortfolioPosition = Holding & TickerProfile & {
  weight: number; marketValue: number; notFound?: boolean
}

type PortfolioAnalysis = {
  positions: PortfolioPosition[]
  totalValue: number; currency: string
  sectors: { sector: string; weight: number }[]
  geographies: { country: string; weight: number }[]
  capTiers: { tier: CapTier; weight: number }[]
  warnings: { ticker: string; weight: number; level: 'amber' | 'red' }[]
  notFound: string[]; analyzedAt: string
}
```

## Build Order (Step-by-Step)

1. `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias`
2. `npm install recharts @supabase/supabase-js @supabase/ssr lucide-react clsx tailwind-merge jspdf html2canvas`
3. Install Google Fonts in `layout.tsx`: DM Sans, Inter, JetBrains Mono via `next/font/google`
4. Configure `tailwind.config.ts` with all design tokens above
5. Create `.env.example` and `.env.local` (stub values for dev)
6. Create `src/types/index.ts`
7. Create `src/lib/utils.ts` (`cn()`, `formatCurrency()`, `formatPct()`, `capTier()`)
8. Create `src/lib/cache.ts` (in-memory Map with TTL)
9. Create `src/lib/rateLimit.ts` (token bucket for AV)
10. Create `src/lib/api/fmp.ts` (FMP profile fetcher with cache)
11. Create `src/lib/api/alphavantage.ts` (AV enrichment with queue)
12. Create `src/lib/api/frankfurter.ts` (FX rates with cache)
13. Create `src/lib/analysis.ts` (`parseInput()`, `computeWeights()`, group functions)
14. Create `src/lib/pdf.ts` (`generatePDF()` using html2canvas + jsPDF)
15. Create `src/lib/supabase/client.ts`, `server.ts`, `middleware.ts`
16. Create `src/middleware.ts` (protect `/dashboard` and `/settings`)
17. Build shared UI: `Button`, `Card`, `Input`, `Badge`, `Toast`, `Modal`, `Skeleton`, `Tooltip`
18. Create `src/context/AnalysisContext.tsx`
19. Build `src/app/layout.tsx` (fonts, metadata, AnalysisProvider)
20. Build API route `src/app/api/analyze/route.ts` (POST — core analysis)
21. Build API route `src/app/api/enrich/[symbol]/route.ts` (GET — AV enrichment)
22. Build API route `src/app/api/rates/route.ts` (GET — FX rates)
23. Build API routes `src/app/api/portfolios/route.ts` + `[id]/route.ts`
24. Build API routes `src/app/api/reports/route.ts` + `[id]/route.ts`
25. Build `src/components/features/PortfolioInput.tsx`
26. Build `src/components/features/SectorChart.tsx`
27. Build `src/components/features/GeographyChart.tsx`
28. Build `src/components/features/MarketCapChart.tsx`
29. Build `src/components/features/StockCard.tsx`
30. Build `src/components/features/ConcentrationAlerts.tsx`
31. Build `src/components/features/DeltaIndicator.tsx`
32. Build `src/components/features/AnalysisView.tsx` (assembles all charts + cards)
33. Build `src/components/features/ExportButton.tsx` + `ShareButton.tsx` + `CurrencySelector.tsx`
34. Build `src/components/features/UpgradeModal.tsx` + `AuthModal.tsx`
35. Build `src/app/page.tsx` (landing + inline analysis view)
36. Build `src/app/auth/page.tsx`
37. Build `src/components/features/PortfolioCard.tsx` + `AnalysisHistory.tsx`
38. Build `src/app/dashboard/page.tsx`
39. Build `src/app/report/[id]/page.tsx`
40. Build `src/components/features/PricingTable.tsx`
41. Build `src/app/pricing/page.tsx`
42. Build `src/app/settings/page.tsx`
43. Run `npm run build` — fix all TypeScript and ESLint errors
44. Verify all routes render; verify core analysis flow works end-to-end

## Known Risks

- **FMP 250 req/day free tier:** Cache mitigates this but cold starts (no cached data) will burn through budget quickly. Pre-warm cache for top 100 tickers or accept degraded capacity until API key is upgraded. Recommend purchasing FMP Starter ($14/mo) before any real traffic.
- **Alpha Vantage 5 req/min:** Token bucket + queue means enrichment can lag or silently skip. UI must handle missing enrichment gracefully (show "—"). Do NOT block analysis on AV.
- **html2canvas PDF quality:** Canvas rendering of charts may have DPI issues. Use `scale: 2` option in html2canvas. Test chart visibility in exported PDF.
- **Supabase RLS:** Reports table needs a policy allowing public read by UUID (no auth). Ensure policy is set up correctly or `/report/[id]` will 403.
- **Rate limit for anonymous users:** localStorage-based counter can be trivially reset. This is acceptable for MVP free tier (not security-critical).
- **Report expiry (7 days):** Free-tier reports only. Need to mark expiry at creation time and check on read. Consider a Vercel cron to clean expired rows — or just check `expires_at` on read and return 410.

## Plugin Usage Notes
- **Builder:** Use `/feature-dev` for `src/app/dashboard/page.tsx` (complex data fetching + history + delta tracking) and `src/app/api/analyze/route.ts` (parallel fetches + cache + fallback logic)
- **Builder:** Use `/frontend-design` for shared UI components (Phase 2) with the cool-blue, Bloomberg-inspired aesthetic. DM Sans headings, Inter body, light mode, professional financial tool feel
- **Designer:** Aesthetic direction is light-first, minimal-professional, Bloomberg-terminal-made-accessible. Use chart colors palette for all data visualizations. Avoid gradients.
- **QA:** Run `silent-failure-hunter` on `src/lib/api/fmp.ts`, `src/lib/api/alphavantage.ts`, `src/app/api/analyze/route.ts` — these have the most failure paths
- **QA:** Run `code-reviewer` on `src/lib/analysis.ts` and `src/lib/rateLimit.ts`

## Questions for Operator
- **Supabase project:** Should we create a new Supabase project or reuse an existing one? Need URL + anon key + service role key.
- **FMP API key:** Free tier (250/day) or should we start with paid? Recommend Starter ($14/mo) for any real usage.
- **Plan enforcement:** v1 spec mentions plan tiers but there's no Stripe integration described. For MVP, should plan be a column in a `profiles` table (manually set) or omitted entirely (all users get "free" behavior)? Recommend: hardcode `plan = 'free'` for all users in v1, unlock pro features behind a coming-soon message.
