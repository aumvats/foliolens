# FolioLens

Instant portfolio exposure analysis for retail investors and independent financial advisors. Paste your stock tickers and share counts — get a visual breakdown of your concentration by sector, geography, and market cap in under 5 seconds.

## Setup

### Prerequisites

- Node.js 18+
- npm

### Environment Variables

Copy `.env.example` to `.env.local` and fill in the required values:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Supabase service role key (for admin operations) |
| `FMP_API_KEY` | Yes | Financial Modeling Prep API key ([get one free](https://site.financialmodelingprep.com/developer/docs)) |
| `ALPHA_VANTAGE_API_KEY` | Yes | Alpha Vantage API key ([get one free](https://www.alphavantage.co/support/#api-key)) |

### Database Setup

Run the Supabase schema SQL from `IMPLEMENTATION-PLAN.md` against your Supabase project to create the required tables.

### Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Spec

See [PROJECT-1774197204-SPEC.md](./PROJECT-1774197204-SPEC.md) for the full product specification.
