# FolioLens — Product Specification

> See what you actually own. Instant portfolio exposure analysis for retail investors and independent financial advisors.

---

## 1. Product Overview

FolioLens is an instant portfolio exposure analyzer. Paste your stock tickers and share counts — get a visual breakdown of your actual concentration by sector, geography, market cap tier, and single-stock risk in under 5 seconds. The alternative is Bloomberg ($24K/year), Morningstar X-Ray ($35/month behind a premium paywall), or connecting all your brokerage accounts to a third-party aggregator like Empower. FolioLens works with zero account connections, zero data sharing, and instant results. Type tickers, see charts, know your blind spots.

---

## 2. Target Personas

### Persona 1: DIY Retail Investor

- **Role:** Self-directed investor managing $10K–$500K across 1-3 brokerage apps (Robinhood, Fidelity, Schwab)
- **Core pain:** "I keep buying tech stocks because they're familiar — I have no idea if I'm dangerously concentrated in one sector."
- **Price sensitivity:** Uses free tools (Yahoo Finance, Google Finance). Would pay $5–15/mo for actionable portfolio insights. Currently spends $0 on portfolio analytics.
- **First "aha" moment:** Sees a pie chart showing they're 73% in Technology and 0% in international stocks → "Oh shit, I need to diversify."

### Persona 2: Independent Financial Advisor (RIA)

- **Role:** Solo or small-team RIA managing 20–50 client portfolios manually
- **Core pain:** "Before every prospect meeting, I manually build portfolio exposure charts in Excel. Takes 45 minutes per portfolio."
- **Price sensitivity:** Currently pays $50–200/mo for portfolio analytics tools (Morningstar Advisor Workstation, Kwanti, YCharts). Would pay $19–29/mo for a faster, simpler alternative for quick prospect snapshots.
- **First "aha" moment:** Pastes a prospect's holdings list → gets a client-ready exposure report in 10 seconds → "This used to take me 45 minutes in Excel."

### Persona 3: Finance Content Creator

- **Role:** YouTube finance creator or newsletter writer who analyzes viewer-submitted portfolios
- **Core pain:** "I manually look up each stock to create portfolio breakdown graphics for my videos. 10 portfolios per video = 3 hours of data entry."
- **Price sensitivity:** $10–20/mo for tools that save production time. Currently uses free tools and Excel.
- **First "aha" moment:** Pastes a viewer-submitted portfolio → gets shareable charts instantly → "I can analyze 10 portfolios per video now instead of 2."

---

## 3. API Integrations

### Financial Modeling Prep (Primary)

- **Base URL:** `https://financialmodelingprep.com/api/v3`
- **Auth:** API Key (email signup, no credit card required)
- **Rate limit:** 250 requests/day on free tier
- **Data provided:** Company profiles — sector, industry, country of HQ, market cap, stock price, currency, exchange, description, number of employees
- **How it's used:** Primary data source. When user enters tickers, FolioLens calls `/profile/{symbol}` for each ticker to get sector classification, geographic headquarters, market cap, and current price. Results are aggregated across the portfolio to compute exposure percentages by sector, geography, and market cap tier. Portfolio weights are calculated as `(shares × price) / total_portfolio_value`.
- **Failure mode:** Fall back to Alpha Vantage for the same data points. If both APIs fail, show cached data with a "Last updated X hours ago" badge. If no cache exists for a ticker, display a red badge: "Unable to fetch {TICKER} — check the symbol and try again." The rest of the portfolio still analyzes normally.

### Alpha Vantage (Secondary / Enrichment)

- **Base URL:** `https://www.alphavantage.co/query`
- **Auth:** API Key (email signup, no credit card required)
- **Rate limit:** 5 requests/minute, 500 requests/day on free tier
- **Data provided:** Company overview — sector, industry, country, market cap, PE ratio, forward PE, dividend yield, 52-week high/low, beta, EPS, book value
- **How it's used:** Secondary data source and enrichment layer. Used to add valuation metrics (PE ratio, dividend yield, beta) to individual stock cards on the analysis dashboard. Also serves as fallback when FMP is rate-limited or down. Requests are queued server-side to respect the 5/min limit.
- **Failure mode:** Non-critical enrichment. If Alpha Vantage is unavailable, the core exposure analysis (sector, geography, market cap) still works from FMP data alone. Enrichment fields (PE, beta, dividend yield) show "—" in the UI with a tooltip: "Additional metrics temporarily unavailable."

### Frankfurter (Currency Conversion)

- **Base URL:** `https://api.frankfurter.app`
- **Auth:** None
- **Rate limit:** Unlimited (fair use)
- **Data provided:** Real-time exchange rates for 30+ fiat currencies (EUR, GBP, JPY, CAD, AUD, etc.)
- **How it's used:** Converts total portfolio value and per-position values to the user's preferred display currency. If a user holds stocks listed on foreign exchanges (LSE in GBP, TSE in JPY), Frankfurter normalizes all values to a common base currency for accurate portfolio weighting. Also powers the currency selector dropdown in settings.
- **Failure mode:** Default to USD display with a subtle banner: "Currency conversion unavailable — showing USD values." All percentage-based calculations (sector %, geography %) are unaffected since they're weight-based, not currency-dependent.

---

## 4. Core User Flows

### Flow 1: First-Time Portfolio Analysis (Onboarding — 3 steps)

1. **User lands on homepage** → sees hero text "See What You Actually Own" with a large text input area and placeholder: `AAPL 50, MSFT 30, GOOGL 20, JPM 40...` | **System:** renders landing page with sample portfolio pre-filled as ghosted placeholder text.
2. **User types or pastes their holdings** and clicks "Analyze" → **System:** parses input (accepts comma-separated, newline-separated, or tab-separated formats), extracts ticker-quantity pairs, validates tickers, fetches company profiles from FMP in parallel, calculates portfolio weights, sector breakdown, geography breakdown, and market cap distribution.
3. **Dashboard populates** with animated chart transitions (sector pie chart, geography bar chart, market cap donut, concentration warning flags) → **System:** highlights any position exceeding 20% of portfolio weight in amber, any exceeding 35% in red. Total time from click to dashboard: under 5 seconds for 15 tickers.

### Flow 2: Returning User — Portfolio Update

1. **User logs in** → sees saved portfolio dashboard with last analysis date and summary stats → **System:** loads saved portfolio data from Supabase, displays most recent analysis.
2. **User clicks "Update Holdings"** → input area appears pre-filled with saved tickers and quantities. User modifies (adds NVDA 25, removes TSLA) → clicks "Re-Analyze" → **System:** re-fetches profiles for new/changed tickers, recalculates all metrics.
3. **Dashboard updates with change indicators** showing deltas: "Tech: 73% → 58% ↓", "New position: NVDA (8.2%)", "Removed: TSLA" → **System:** saves new snapshot to history, enabling drift tracking over time.

### Flow 3: Export Analysis Report

1. **User completes analysis** → clicks "Export" button in top bar → **System:** shows format picker (PDF report, PNG chart image).
2. **User selects PDF** → **System:** generates a clean one-page report with portfolio summary, all exposure charts, concentration warnings, and individual position table. Download starts automatically.
3. **If export fails** → **System:** shows toast: "Export failed — try refreshing the page." If user is on free tier and tries to export → upgrade modal: "PDF export is a Pro feature. Upgrade for $9/mo."

---

## 5. Design System

FolioLens is a finance tool for professionals and serious retail investors. The design should feel trustworthy, calm, and precise — like a Bloomberg terminal made accessible. Light mode default. Cool blue palette conveys trust and competence.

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

---

## 6. Routes

| Path | Page Name | Auth Required | Description |
|------|-----------|---------------|-------------|
| `/` | Landing / Analyzer | No | Hero input for tickers, instant analysis without signup. Marketing content below fold. |
| `/dashboard` | Portfolio Dashboard | Yes | Saved portfolio with full exposure charts, history, and change tracking. |
| `/report/:id` | Shared Report | No | Read-only shareable view of a specific analysis. Public link, no auth needed. |
| `/pricing` | Pricing | No | Plan comparison (Free, Pro, Advisor) with feature matrix and upgrade CTA. |
| `/settings` | Account Settings | Yes | Profile, preferred display currency, saved portfolios management, account deletion. |
| `/auth` | Sign In / Sign Up | No | Email + password authentication (sign in and sign up toggle). |

---

## 7. Pricing

### Free — $0/mo
- 3 analyses per day
- Up to 15 tickers per analysis
- Sector and geography charts only
- No saved portfolios (analysis visible until page refresh)
- Shareable report links (read-only, expire after 7 days)
- **Upgrade trigger:** "Save this portfolio" or "Export PDF" prompts signup → upgrade.
- **Who it's for:** Casual investors who want a quick portfolio checkup once a week.

### Pro — $9/mo
- Unlimited analyses
- Up to 50 tickers per analysis
- Full exposure suite: sector, geography, market cap tier, single-stock concentration, valuation metrics (PE, beta, dividend yield)
- Save up to 5 portfolios with change-over-time tracking
- PDF and PNG export
- Preferred display currency (30+ currencies)
- **Who it's for:** Active DIY investors who manage their own portfolio and want ongoing visibility into their exposure.

### Advisor — $29/mo
- Everything in Pro
- Up to 200 tickers per analysis
- Save up to 50 portfolios (one per client)
- White-label PDF reports (upload custom logo, firm name in header)
- Batch analysis: paste multiple portfolios separated by `---`, analyze all at once
- Priority data refresh (enrichment metrics load first)
- **Who it's for:** Independent financial advisors and small RIAs who need quick client portfolio snapshots.

---

## 8. Key User Flows (Detailed)

### Flow 1: Anonymous First Analysis

1. User lands on `/` → hero section: "See What You Actually Own" with input area and "Analyze" button.
2. User types: `AAPL 100, MSFT 50, GOOGL 30, AMZN 20, JPM 40, JNJ 25, PG 30, XOM 35, V 45, DIS 20`
3. System: parses input → extracts 10 ticker-quantity pairs.
4. System: calls FMP `/profile/{symbol}` for each ticker (parallel, server-side).
5. System: for any ticker not found → marks it with red badge "Not found" and excludes from analysis.
6. System: calculates portfolio weights → `AAPL weight = (100 × $price) / sum(all positions × prices)`.
7. System: groups by sector → renders animated pie chart. Groups by country → renders horizontal bar chart. Groups by market cap tier (Mega >$200B, Large $10-200B, Mid $2-10B, Small <$2B) → renders donut chart.
8. System: flags concentration risks → any position >20% gets amber warning, >35% gets red warning.
9. Dashboard is fully interactive: hover sectors for details, click to see constituent stocks.
10. **Error: API rate limited** → "We're experiencing high demand. Your analysis will be ready in about 60 seconds." System retries with exponential backoff.
11. **Error: Invalid input format** → Inline validation: "Could not parse your holdings. Use format: TICKER QUANTITY, separated by commas or newlines."

### Flow 2: Save Portfolio and Track Changes

1. User completes analysis → sees banner: "Want to track how your exposure changes over time? Save this portfolio."
2. User clicks "Save" → if not authenticated, auth modal appears (email + password sign up/in).
3. After auth → portfolio saved to Supabase with timestamp, ticker list, and all computed metrics.
4. User returns next week → navigates to `/dashboard` → sees saved portfolio card with last analysis date.
5. User clicks "Re-Analyze" → system re-fetches current prices and profiles.
6. Dashboard shows delta indicators: "Technology: 68% → 72% ↑ (+4pp)", "Financials: 15% → 12% ↓ (-3pp)".
7. New positions are highlighted in green, removed positions shown struck-through in gray.
8. **Error: User exceeds 5 saved portfolios on Pro** → "You've reached the limit of 5 saved portfolios. Delete one or upgrade to Advisor."
9. **Error: Save fails (network/DB)** → Toast: "Could not save — your analysis is still visible. Try saving again."

### Flow 3: Advisor Batch Analysis

1. Advisor navigates to `/` → enters multiple portfolios separated by `---`:
   ```
   AAPL 100, MSFT 50, GOOGL 30
   ---
   VTI 200, BND 150, VXUS 100
   ---
   TSLA 500, NVDA 200, AMD 150
   ```
2. System: detects batch format → parses 3 separate portfolios.
3. System: deduplicates tickers across portfolios (AAPL only fetched once) → fetches all profiles.
4. System: renders a tabbed view — "Portfolio 1", "Portfolio 2", "Portfolio 3" — each with full exposure dashboard.
5. Summary tab shows comparison: side-by-side sector breakdown for all 3 portfolios.
6. Advisor clicks "Export All" → downloads a multi-page PDF with each portfolio on its own page plus a comparison page.
7. **Error: Free/Pro user tries batch** → "Batch analysis is an Advisor feature. Upgrade for $29/mo."
8. **Error: Batch exceeds 200 total tickers** → "Batch analysis supports up to 200 total tickers. Your batch has 245. Remove some positions and try again."

---

## 9. Technical Constraints

### Performance Targets
- Landing page initial load: < 1.5 seconds
- Portfolio analysis (15 tickers): < 4 seconds end-to-end
- Portfolio analysis (50 tickers): < 8 seconds end-to-end
- Chart rendering after data arrives: < 500ms
- PDF export generation: < 3 seconds

### Data Handling
- **Client-side:** Chart rendering (Recharts or similar), portfolio weight calculations, input parsing and validation, local storage of anonymous analysis
- **Server-side (Next.js API routes):** All external API calls to FMP and Alpha Vantage (API keys never exposed to client), response caching layer, Supabase auth and database operations, PDF generation
- **API keys:** Stored as server-side environment variables only. Client never makes direct calls to FMP or Alpha Vantage.

### Rate Limit Strategy
- **FMP (250 req/day):** Aggressive server-side caching of company profiles with 24-hour TTL (sector and geography data changes rarely). Top 100 tickers by US market volume pre-warmed in cache on a daily cron. Estimated cache hit rate for typical portfolios: 70-80%. Effective capacity: ~800-1000 analyses/day.
- **Alpha Vantage (5 req/min, 500 req/day):** Used only for enrichment fields (PE, beta, dividend yield). Requests queued server-side with a token bucket limiter at 4 req/min to stay safely under limit. Cache enrichment data for 4 hours. If queue exceeds 30 seconds wait time, skip enrichment and show "—" for those fields.
- **Frankfurter (unlimited):** Cache exchange rates for 1 hour. Called once per analysis session, not per ticker.

### API Cost Per User Estimate
- Free tier user: ~2 analyses/day × 10 tickers × 0.3 cache miss rate = 6 API calls/day = 180/month
- Pro user: ~3 analyses/day × 25 tickers × 0.25 cache miss rate = ~19 API calls/day = 570/month
- Combined FMP + Alpha Vantage free capacity: (250 + 500) × 30 = 22,500 req/month
- Serves comfortably: ~40-50 concurrent active users on free API tiers
- At ~50 paying users ($450/mo revenue), FMP Starter plan ($14/mo for 300 req/min) covers unlimited growth. Revenue exceeds API cost by 30x.

### Persistence
- **Supabase:** User accounts (email + password auth), saved portfolios (tickers, quantities, analysis snapshots), analysis history with timestamps
- **Server-side cache:** In-memory Map or Vercel KV for API response caching (company profiles, exchange rates)
- **localStorage:** Anonymous users' most recent analysis (survives page refresh). Isolated try/catch for all localStorage writes to handle Safari private mode and quota errors.

---

## 10. v1 vs v2 Scope

### v1: Build This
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

### v2: Deferred
- CSV / brokerage file import (parse Fidelity, Schwab, Robinhood export formats)
- Portfolio comparison mode (side-by-side two saved portfolios)
- White-label PDF reports (custom logo, firm name)
- Batch analysis for Advisors (multiple portfolios in one input)
- Risk metrics: beta-weighted portfolio exposure, Sharpe ratio estimate
- Dividend income analysis (projected annual dividend income by position)
- Historical drift tracking (chart portfolio sector weights over time across snapshots)
- Sector drill-down (click Technology → see sub-industries: Software, Hardware, Semiconductors)
- Benchmark overlay (S&P 500 sector weights shown as ghost bars behind user's portfolio)
- Team features: shared portfolio workspace for advisory firms
- ETF look-through (detect ETF tickers → decompose into underlying sector exposure)

### Boundary Statement
v1 ships when: a user can paste tickers, see sector/geography/market-cap exposure charts, save their portfolio, and export a PDF — all with sub-5-second analysis time.

v2 begins when: 50+ weekly active users validate that the core exposure analysis is useful and request deeper analytics (ETF decomposition, drift tracking, batch analysis).
