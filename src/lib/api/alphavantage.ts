import { cacheGet, cacheSet, TTL_4H } from "@/lib/cache";
import { acquireToken } from "@/lib/rateLimit";
import type { TickerProfile } from "@/types";

const BASE_URL = "https://www.alphavantage.co/query";

type AVOverview = {
  Symbol: string;
  Name: string;
  Sector: string;
  Industry: string;
  Country: string;
  MarketCapitalization: string;
  PERatio: string;
  ForwardPE: string;
  DividendYield: string;
  Beta: string;
  "52WeekHigh": string;
  "52WeekLow": string;
  EPS: string;
};

function parseNum(val: string | undefined): number | undefined {
  if (!val || val === "None" || val === "-") return undefined;
  const n = parseFloat(val);
  return isNaN(n) ? undefined : n;
}

export async function fetchAVOverview(
  symbol: string
): Promise<Partial<TickerProfile> | null> {
  const cacheKey = `av:${symbol.toUpperCase()}`;
  const cached = cacheGet<Partial<TickerProfile>>(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    console.error("ALPHA_VANTAGE_API_KEY not configured");
    return null;
  }

  const canProceed = await acquireToken();
  if (!canProceed) {
    console.warn(`AV rate limit queue too long for ${symbol}, skipping`);
    return null;
  }

  try {
    const res = await fetch(
      `${BASE_URL}?function=OVERVIEW&symbol=${encodeURIComponent(symbol)}&apikey=${apiKey}`
    );

    if (!res.ok) {
      console.error(`AV error for ${symbol}: ${res.status}`);
      return null;
    }

    const data: AVOverview = await res.json();
    if (!data.Symbol) return null;

    const enrichment: Partial<TickerProfile> = {
      pe: parseNum(data.PERatio),
      forwardPe: parseNum(data.ForwardPE),
      dividendYield: parseNum(data.DividendYield),
      beta: parseNum(data.Beta),
      weekHigh52: parseNum(data["52WeekHigh"]),
      weekLow52: parseNum(data["52WeekLow"]),
    };

    cacheSet(cacheKey, enrichment, TTL_4H);
    return enrichment;
  } catch (err) {
    console.error(`AV fetch failed for ${symbol}:`, err);
    return null;
  }
}

export async function fetchAVAsProfile(
  symbol: string
): Promise<TickerProfile | null> {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    console.error("ALPHA_VANTAGE_API_KEY not configured (fetchAVAsProfile)");
    return null;
  }

  const canProceed = await acquireToken();
  if (!canProceed) {
    console.warn(`AV rate limit queue too long for ${symbol} (fetchAVAsProfile), skipping`);
    return null;
  }

  try {
    const res = await fetch(
      `${BASE_URL}?function=OVERVIEW&symbol=${encodeURIComponent(symbol)}&apikey=${apiKey}`
    );
    if (!res.ok) {
      console.error(`AV profile fallback error for ${symbol}: HTTP ${res.status}`);
      return null;
    }

    const data: AVOverview = await res.json();
    if (!data.Symbol) return null;

    return {
      symbol: data.Symbol,
      companyName: data.Name || symbol,
      sector: data.Sector || "Unknown",
      industry: data.Industry || "Unknown",
      country: data.Country || "Unknown",
      mktCap: parseNum(data.MarketCapitalization) || 0,
      price: 0, // AV OVERVIEW has no price field; computeAnalysis() treats price=0 as notFound
      currency: "USD",
      pe: parseNum(data.PERatio),
      forwardPe: parseNum(data.ForwardPE),
      dividendYield: parseNum(data.DividendYield),
      beta: parseNum(data.Beta),
      weekHigh52: parseNum(data["52WeekHigh"]),
      weekLow52: parseNum(data["52WeekLow"]),
    };
  } catch (err) {
    console.error(`AV profile fallback failed for ${symbol}:`, err);
    return null;
  }
}
