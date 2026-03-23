# Build Constraints — FolioLens

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Recharts (or lightweight charting library) for portfolio charts
- Supabase (auth + database)

## Design System

```
Colors:
  primary:       #1E40AF
  bg:            #F8FAFC
  surface:       #FFFFFF
  border:        #E2E8F0
  text-primary:  #0F172A
  text-secondary:#64748B
  accent:        #2563EB
  success:       #10B981
  error:         #EF4444
  warning:       #F59E0B

Typography:
  heading-font:  DM Sans
  body-font:     Inter
  mono-font:     JetBrains Mono
  h1: 28px, weight 700
  h2: 22px, weight 600
  h3: 18px, weight 600
  body: 14px, line-height 1.6
  small: 12px, line-height 1.5
  mono: 13px, line-height 1.5
  letter-spacing-headings: -0.02em
  letter-spacing-body: 0em
  letter-spacing-labels: 0.03em

Spacing:
  base-unit: 4px
  scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

Border Radius:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px

Shadows:
  card: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)
  dropdown: 0 4px 12px rgba(15, 23, 42, 0.08)
  modal: 0 8px 30px rgba(15, 23, 42, 0.12)

Animation:
  fast:   120ms ease-out
  normal: 200ms ease-out
  slow:   350ms ease-out
  chart:  500ms cubic-bezier(0.34, 1.56, 0.64, 1)

Mode: light

Component Specs:
  button-height: 36px
  input-height: 40px
  input-bg: #F1F5F9
  input-border: #CBD5E1
  input-focus-ring: 0 0 0 3px rgba(37, 99, 235, 0.15)
  card-padding: 24px
  max-content-width: 1120px
  sidebar-width: 240px
  chart-colors: ["#2563EB", "#7C3AED", "#059669", "#D97706", "#DC2626", "#0891B2", "#4F46E5", "#CA8A04"]
```

## API Integrations

### Financial Modeling Prep (Primary)
- Base URL: `https://financialmodelingprep.com/api/v3`
- Auth: API Key via `?apikey=YOUR_KEY` query parameter
- Rate limit: 250 req/day free tier
- Key endpoint: `/profile/{symbol}` — returns sector, industry, country, market cap, price, currency

### Alpha Vantage (Secondary / Enrichment)
- Base URL: `https://www.alphavantage.co/query`
- Auth: API Key via `?apikey=YOUR_KEY` query parameter
- Rate limit: 5 req/min, 500 req/day free tier
- Key endpoint: `?function=OVERVIEW&symbol={symbol}` — returns PE ratio, beta, dividend yield, 52-week range

### Frankfurter (Currency Conversion)
- Base URL: `https://api.frankfurter.app`
- Auth: None
- Rate limit: Unlimited
- Key endpoint: `/latest?from=USD&to=EUR,GBP,JPY,CAD` — returns exchange rates

## Build Rules
- npm run build MUST pass before you consider any agent done
- No placeholder content (lorem ipsum, "coming soon", fake data)
- No external images unless from a free CDN — use SVG icons
- Error states must be visible in the UI, not just console.log
- Mobile-responsive by default
- All API calls go through Next.js API routes — never expose API keys to the client
- Cache company profiles server-side for 24 hours (sector/geography data is stable)
- Every fetch() must check res.ok before calling res.json()
- Every catch block must log, re-throw, or explicitly comment why swallowing is safe
- localStorage writes must be in their own inner try/catch, separate from fetch logic
- Auth is email + password only via Supabase (no OAuth, no magic links)

## v1 Scope Boundary
- Single text input accepting "TICKER QTY" pairs (comma, newline, or tab separated)
- Input validation with clear error messages for invalid tickers or formats
- Portfolio exposure charts: sector (pie), geography (horizontal bar), market cap tier (donut)
- Individual stock cards showing ticker, name, sector, weight, price
- Single-stock concentration warnings (amber at >20%, red at >35%)
- 3 free analyses/day for anonymous users
- Email + password auth via Supabase
- Save up to 5 portfolios per account (Pro)
- Analysis history with date stamps and delta indicators
- Preferred display currency selector (USD, EUR, GBP, JPY, CAD — powered by Frankfurter)
- PDF export of analysis (Pro/Advisor)
- Shareable read-only report links
- Mobile-responsive layout (charts reflow to single column on mobile)
- Landing page with product explanation and sample analysis
