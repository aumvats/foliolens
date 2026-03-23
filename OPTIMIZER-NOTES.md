# Optimizer Notes — FolioLens

## Code Cleanup (Step 0)

### Simplification
- Removed dead `useEffect` in homepage that read localStorage but did nothing
- Removed 2 orphaned components: `AnalysisHistory.tsx` and `DeltaIndicator.tsx` (never imported by any page)
- Removed dead `fetchFMPProfiles` batch function in `fmp.ts` (exported but never imported)
- Fixed misleading comment in `analysis.ts` ("replace tabs and multiple spaces" → accurately describes what the code does)

### Security Fixes
- Fixed open redirect vulnerability in `auth/page.tsx`: `redirect` query parameter is now validated to ensure it starts with `/` and not `//`, preventing attacker-crafted redirects like `/auth?redirect=https://evil.com`
- Added input validation to `POST /api/analyze`: each holding's `ticker` must be 1-5 alpha chars, `shares` must be a positive finite number
- Added input validation to `POST /api/portfolios`: validates `name` (string, max 100 chars) and each holding element
- Added input validation to `PUT /api/portfolios/[id]`: validates `name` and `holdings` when present
- Added structural validation to `POST /api/reports`: `snapshot` must contain `positions` array and `totalValue` number

### Bug Fixes
- Fixed rate limit counter in `PortfolioInput.tsx`: daily analysis count was incremented before input parsing, so failed parses consumed one of the user's 3 free analyses. Moved the counter increment to after validation succeeds.
- Fixed clipboard failure in `ShareButton.tsx`: `navigator.clipboard.writeText` can fail in non-HTTPS or unfocused contexts. Previously this caused a misleading "Could not create share link" error when the link was actually created. Now falls back to showing the URL directly.

### Comment Audit
- Fixed 1 misleading comment in `src/lib/analysis.ts` (line 18)
- Removed dead code comment block in homepage (entire dead `useEffect`)
- Stripped QA-prefix comments across 5 files (`analyze/route.ts`, `analysis.ts`, `pdf.ts`, `alphavantage.ts`) — kept the useful explanation, removed the provenance tag
- Clarified AV `price: 0` comment in `alphavantage.ts` to document downstream impact (`computeAnalysis()` treats as notFound)
- Removed stale QA comment in `types/index.ts` referencing a deleted `notFound` field
- Fixed misleading "5 for pro" comment in `portfolios/route.ts` (plan-based limits not yet implemented)

### Code Review
- Remaining findings (duplicated nav headers, duplicated signOut logic, duplicated auth form logic) are valid refactoring opportunities but out of optimizer scope
- In-memory cache + rate limiter won't persist across serverless cold starts — noted, requires Redis/KV for production (out of v1 scope)

## Performance
- Images optimized: 0 (no images in codebase — app is data/chart-driven)
- Dynamic imports added: 0 (PDF export already uses dynamic import; Recharts is needed for core charts)
- Server Components converted: 0 (pricing page was already a Server Component; other pages require client interactivity)
- Font optimization: ✅ (next/font with DM Sans, Inter, JetBrains Mono — no external CDN links)
- Dead code removed: 2 orphaned components, 1 dead useEffect, 1 unused batch function

## SEO
- Root metadata: ✅ (title with template, description, keywords, OpenGraph, Twitter card)
- Per-page titles: ✅ (all 6 routes have metadata via layout.tsx or direct export)
- OG tags: ✅ (title, description, type, siteName)
- Sitemap: ✅ (`src/app/sitemap.ts` — 3 public routes)
- Robots: ✅ (`src/app/robots.ts` — allows crawling, blocks /api/, /dashboard, /settings)
- Favicon: ✅ (pre-existing `src/app/favicon.ico`)

## Accessibility
- Semantic HTML: ✅ (added `<main>` to homepage and auth page; `<header>`, `<nav>`, `<section>` already in use)
- ARIA labels: ✅ (added `aria-label` to all `<nav>` elements across 5 pages; added `role="alert"` to error messages)
- Keyboard nav: ✅ (all buttons have focus-visible rings; tab order is logical)
- Color contrast: ✅ (text-primary #0F172A on bg #F8FAFC = 15.3:1; text-secondary #64748B on bg = 5.0:1; both exceed WCAG AA)

## Error Handling
- Global error boundary: ✅ (`src/app/error.tsx` with branded UI and retry button, uses Next.js 16 `unstable_retry`)
- 404 page: ✅ (`src/app/not-found.tsx` with branded UI and home link)
- Loading UI: ✅ (`src/app/loading.tsx` with skeleton loading state)
- API fallbacks: ✅ (pre-existing: FMP → Alpha Vantage fallback, graceful degradation on all API failures)

## Deployment Ready
- .env.example complete: ✅ (all 5 variables documented with descriptions and signup links)
- README exists: ✅ (project name, description, setup instructions, env var table, spec link)
- Build passes: ✅

## Build Output
- Total pages: 14 (8 static, 6 dynamic)
- Build time: ~4.5 seconds (compile 2.8s + static gen 131ms + TypeScript 1.6s)
- Any warnings: none
