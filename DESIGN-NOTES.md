# Design Notes — FolioLens

## Design System Applied
- Color tokens: ✅ all match spec (primary #1E40AF, accent #2563EB, bg #F8FAFC, surface #FFFFFF, border #E2E8F0, text-primary #0F172A, text-secondary #64748B, success #10B981, error #EF4444, warning #F59E0B, input-bg #F1F5F9, input-border #CBD5E1)
- Typography: ✅ (DM Sans headings, Inter body, JetBrains Mono code; h1 28px/700, h2 22px/600, h3 18px/600, body 14px/1.6, letter-spacing -0.02em headings, 0.03em labels)
- Spacing: ✅ (4px base unit, Tailwind scale matches spec)
- Border radii: ✅ (sm 4px, md 8px, lg 12px, full 9999px)
- Shadows: ✅ (card, dropdown, modal per spec + card-hover added for interactive lift)
- Animations: ✅ (fast 120ms, normal 200ms, slow 350ms, chart 500ms, all ease-out)

## Changes Made

### globals.css
1. **Added `--shadow-card-hover`** — new shadow token for interactive card hover lift effect
2. **Added animation keyframes** — `fade-in`, `fade-in-up`, `slide-in-right`, `scale-in`, `shimmer` for page transitions and microinteractions
3. **Added CSS custom animation variables** — `--animate-*` tokens for Tailwind v4 integration
4. **Added `.stagger-children`** — CSS-only staggered animation delays (50ms per child, up to 10 children) for list/grid reveals

### UI Components
5. **Button.tsx** — Added `focus-visible` ring (3px accent/20), `active:scale-[0.97]` pressed state, `shadow-sm` on primary with `hover:shadow-md` lift, upgraded from `transition-colors` to `transition-all`
6. **Card.tsx** — Added `transition-shadow duration-normal` for smooth hover shadow transitions
7. **Modal.tsx** — Added `animate-fade-in` on backdrop, `animate-scale-in` on content panel, close button now has `hover:bg-input-bg` and `p-1 rounded-md` for better hit target
8. **Toast.tsx** — Replaced broken `animate-in slide-in-from-right` (required missing tailwindcss-animate plugin) with working `animate-slide-in-right` custom animation; added `transition-opacity` on dismiss button
9. **Skeleton.tsx** — Replaced flat `animate-pulse bg-input-bg` with gradient shimmer (`bg-gradient-to-r from-input-bg via-border/40 to-input-bg animate-shimmer`) for a more polished loading feel
10. **Tooltip.tsx** — Added `animate-fade-in`, `pointer-events-none`, and slightly larger padding (`px-2.5 py-1.5`)

### Feature Components
11. **StockCard.tsx** — Added `hover:shadow-card-hover` for interactive lift, `animate-fade-in-up` for entry animation
12. **PortfolioCard.tsx** — Added `hover:shadow-card-hover` and `animate-fade-in-up`
13. **PortfolioInput.tsx** — Added `shadow-card` for depth, `hover:border-input-border` for subtle hover state, changed placeholder opacity from 60% to 50% for better readability
14. **ConcentrationAlerts.tsx** — Added `animate-fade-in-up` on alert items
15. **CurrencySelector.tsx** — Added `transition-all duration-normal` and `hover:border-accent/40` for hover state
16. **PricingTable.tsx** — Added `hover:shadow-card-hover` on plan cards, `hover:border-accent/30` on non-highlighted plans, `hover:bg-input-bg/50 transition-colors` on feature rows, `overflow-x-auto` with `min-w-[480px]` on table for mobile scrollability
17. **SectorChart.tsx** — Added `transition-colors duration-fast` on legend buttons
18. **AnalysisView.tsx** — Added `animate-fade-in` on header, `stagger-children` on stock cards grid, `animate-fade-in-up` on save prompt card

### Pages
19. **All pages** — Added `transition-colors duration-fast` on all nav links; added `group` with `group-hover:scale-110` on logo icon for subtle brand hover
20. **Homepage (/)** — Hero section wrapped in `animate-fade-in-up`; value props grid uses `stagger-children` for sequenced reveal; analysis results section animated on entry; error state animated
21. **Auth (/auth)** — Card gets `animate-fade-in-up` entry; sign-up/sign-in toggle has `transition-colors`
22. **Dashboard (/dashboard)** — Header animated with `animate-fade-in`; portfolio grid uses `stagger-children`; empty state and error state animated; re-analysis results get `animate-fade-in-up`
23. **Pricing (/pricing)** — Header text animated with `animate-fade-in-up`
24. **Settings (/settings)** — Card sections use `stagger-children` for cascading entry; settings title gets `animate-fade-in`; delete confirmation gets `animate-fade-in`
25. **Report (/report/[id])** — Expired/not-found states animated with `animate-fade-in-up`; report content animated on entry

## Responsive Status
| Page | Desktop | Mobile (390px) |
|------|---------|----------------|
| `/` | ✅ | ✅ — single column layout, max-w-2xl input |
| `/auth` | ✅ | ✅ — max-w-sm card with px-4 |
| `/dashboard` | ✅ | ✅ — single column on mobile, 2-col md, 3-col lg |
| `/pricing` | ✅ | ✅ — plan cards stack on mobile, feature table scrolls horizontally |
| `/settings` | ✅ | ✅ — max-w-lg centered, natural stacking |
| `/report/[id]` | ✅ | ✅ — matches homepage responsive behavior |

## Microinteractions Added
- **Page load:** Staggered fade-in-up reveals on value props, dashboard cards, settings cards, stock cards (50ms delay between siblings)
- **Button feedback:** `active:scale-[0.97]` pressed state on all buttons with `transition-all`; primary buttons get shadow-lift on hover
- **Card hover:** Interactive cards (StockCard, PortfolioCard, PricingTable plans) lift with `shadow-card-hover` on hover
- **Focus states:** All buttons get `focus-visible:ring-[3px]` accent ring; inputs already had spec-correct focus ring
- **Toast slide-in:** Fixed broken animation — toasts now slide in from right with 250ms ease-out
- **Modal transitions:** Backdrop fades in, content scales in from 96% with 200ms ease-out
- **Tooltip fade:** Tooltips appear with `animate-fade-in` (200ms)
- **Skeleton shimmer:** Replaced flat pulse with gradient shimmer sweep animation (1.5s loop)
- **Logo hover:** Brand icon scales up 110% on hover for subtle interactivity
- **Nav transitions:** All navigation links have `transition-colors duration-fast` (120ms)

## Build Status
- After design pass: ✅ PASS
