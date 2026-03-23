import type {
  Holding,
  PortfolioPosition,
  SectorBreakdown,
  GeoBreakdown,
  CapBreakdown,
  Warning,
  TickerProfile,
  PortfolioAnalysis,
} from "@/types";
import { capTier } from "@/lib/utils";

// Parse user input into Holding[]
export function parseInput(input: string): { holdings: Holding[]; errors: string[] } {
  const holdings: Holding[] = [];
  const errors: string[] = [];

  // Normalize: replace tabs with spaces, split by comma or newline, trim each entry
  const lines = input
    .replace(/\t/g, " ")
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const line of lines) {
    const match = line.match(/^([A-Za-z]{1,5})\s+(\d+(?:\.\d+)?)$/);
    if (match) {
      holdings.push({
        ticker: match[1].toUpperCase(),
        shares: parseFloat(match[2]),
      });
    } else {
      errors.push(`Could not parse: "${line}"`);
    }
  }

  return { holdings, errors };
}

// Compute portfolio analysis from holdings + profiles
export function computeAnalysis(
  holdings: Holding[],
  profiles: Map<string, TickerProfile>,
  currency = "USD"
): PortfolioAnalysis {
  const positions: PortfolioPosition[] = [];
  const notFound: string[] = [];

  // Build positions
  for (const h of holdings) {
    const profile = profiles.get(h.ticker.toUpperCase());
    // AV fallback profiles have price=0; treat as notFound to avoid $0 positions
    if (!profile || profile.price === 0) {
      notFound.push(h.ticker);
      continue;
    }
    const marketValue = h.shares * profile.price;
    positions.push({
      ...h,
      ...profile,
      weight: 0, // computed below
      marketValue,
    });
  }

  // Total value
  const totalValue = positions.reduce((sum, p) => sum + p.marketValue, 0);

  // Compute weights
  for (const p of positions) {
    p.weight = totalValue > 0 ? (p.marketValue / totalValue) * 100 : 0;
  }

  // Group by sector
  const sectorMap = new Map<string, number>();
  for (const p of positions) {
    sectorMap.set(p.sector, (sectorMap.get(p.sector) || 0) + p.weight);
  }
  const sectors: SectorBreakdown[] = Array.from(sectorMap.entries())
    .map(([sector, weight]) => ({ sector, weight }))
    .sort((a, b) => b.weight - a.weight);

  // Group by geography
  const geoMap = new Map<string, number>();
  for (const p of positions) {
    geoMap.set(p.country, (geoMap.get(p.country) || 0) + p.weight);
  }
  const geographies: GeoBreakdown[] = Array.from(geoMap.entries())
    .map(([country, weight]) => ({ country, weight }))
    .sort((a, b) => b.weight - a.weight);

  // Group by cap tier
  const capMap = new Map<string, number>();
  for (const p of positions) {
    const tier = capTier(p.mktCap);
    capMap.set(tier, (capMap.get(tier) || 0) + p.weight);
  }
  const capTiers: CapBreakdown[] = (["Mega", "Large", "Mid", "Small"] as const)
    .map((tier) => ({ tier, weight: capMap.get(tier) || 0 }))
    .filter((c) => c.weight > 0);

  // Concentration warnings
  const warnings: Warning[] = positions
    .filter((p) => p.weight > 20)
    .map((p) => ({
      ticker: p.ticker,
      weight: p.weight,
      level: p.weight > 35 ? ("red" as const) : ("amber" as const),
    }))
    .sort((a, b) => b.weight - a.weight);

  return {
    positions,
    totalValue,
    currency,
    sectors,
    geographies,
    capTiers,
    warnings,
    notFound,
    analyzedAt: new Date().toISOString(),
  };
}
