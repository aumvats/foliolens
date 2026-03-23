import { cacheGet, cacheSet, TTL_24H } from "@/lib/cache";
import type { TickerProfile } from "@/types";

const BASE_URL = "https://financialmodelingprep.com/api/v3";

type FMPProfile = {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  country: string;
  mktCap: number;
  price: number;
  currency: string;
};

export async function fetchFMPProfile(
  symbol: string
): Promise<TickerProfile | null> {
  const cacheKey = `fmp:${symbol.toUpperCase()}`;
  const cached = cacheGet<TickerProfile>(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.FMP_API_KEY;
  if (!apiKey) {
    console.error("FMP_API_KEY not configured");
    return null;
  }

  try {
    const res = await fetch(
      `${BASE_URL}/profile/${encodeURIComponent(symbol)}?apikey=${apiKey}`
    );

    if (!res.ok) {
      if (res.status === 429) {
        console.warn(`FMP rate limited for ${symbol}`);
        return null; // Caller should fall back to Alpha Vantage
      }
      console.error(`FMP error for ${symbol}: ${res.status}`);
      return null;
    }

    const data: FMPProfile[] = await res.json();
    if (!data || data.length === 0) return null;

    const raw = data[0];
    const profile: TickerProfile = {
      symbol: raw.symbol,
      companyName: raw.companyName,
      sector: raw.sector || "Unknown",
      industry: raw.industry || "Unknown",
      country: raw.country || "Unknown",
      mktCap: raw.mktCap,
      price: raw.price,
      currency: raw.currency || "USD",
    };

    cacheSet(cacheKey, profile, TTL_24H);
    return profile;
  } catch (err) {
    console.error(`FMP fetch failed for ${symbol}:`, err);
    return null;
  }
}