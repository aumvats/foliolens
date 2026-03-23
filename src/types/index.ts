export type Holding = { ticker: string; shares: number };
export type Plan = "free" | "pro" | "advisor";
export type CapTier = "Mega" | "Large" | "Mid" | "Small";

export type TickerProfile = {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  country: string;
  mktCap: number;
  price: number;
  currency: string;
  pe?: number;
  forwardPe?: number;
  dividendYield?: number;
  beta?: number;
  weekHigh52?: number;
  weekLow52?: number;
};

export type PortfolioPosition = Holding &
  TickerProfile & {
    weight: number;
    marketValue: number;
  };

export type SectorBreakdown = { sector: string; weight: number };
export type GeoBreakdown = { country: string; weight: number };
export type CapBreakdown = { tier: CapTier; weight: number };
export type Warning = { ticker: string; weight: number; level: "amber" | "red" };

export type PortfolioAnalysis = {
  positions: PortfolioPosition[];
  totalValue: number;
  currency: string;
  sectors: SectorBreakdown[];
  geographies: GeoBreakdown[];
  capTiers: CapBreakdown[];
  warnings: Warning[];
  notFound: string[];
  analyzedAt: string;
};

export type SavedPortfolio = {
  id: string;
  name: string;
  holdings: Holding[];
  created_at: string;
  updated_at: string;
};

export type AnalysisSnapshot = {
  id: string;
  portfolio_id: string;
  snapshot: PortfolioAnalysis;
  created_at: string;
};
