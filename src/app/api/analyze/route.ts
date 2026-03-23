import { NextResponse } from "next/server";
import { fetchFMPProfile } from "@/lib/api/fmp";
import { fetchAVAsProfile } from "@/lib/api/alphavantage";
import { computeAnalysis } from "@/lib/analysis";
import type { Holding, TickerProfile } from "@/types";

export async function POST(request: Request) {
  // Parse JSON separately so malformed bodies return 400, not 500
  let body: { holdings: Holding[]; currency?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  try {
    const { holdings, currency = "USD" } = body;

    if (!holdings || !Array.isArray(holdings) || holdings.length === 0) {
      return NextResponse.json(
        { error: "No holdings provided" },
        { status: 400 }
      );
    }

    if (holdings.length > 200) {
      return NextResponse.json(
        { error: "Maximum 200 tickers per analysis" },
        { status: 400 }
      );
    }

    for (const h of holdings) {
      if (typeof h.ticker !== "string" || !/^[A-Za-z]{1,5}$/.test(h.ticker)) {
        return NextResponse.json(
          { error: `Invalid ticker: ${String(h.ticker).slice(0, 10)}` },
          { status: 400 }
        );
      }
      if (typeof h.shares !== "number" || !isFinite(h.shares) || h.shares <= 0) {
        return NextResponse.json(
          { error: `Invalid shares for ${h.ticker}` },
          { status: 400 }
        );
      }
    }

    // Deduplicate tickers
    const uniqueTickers = [...new Set(holdings.map((h) => h.ticker.toUpperCase()))];

    // Fetch profiles from FMP (primary), fallback to Alpha Vantage
    const profiles = new Map<string, TickerProfile>();

    const fetchPromises = uniqueTickers.map(async (ticker) => {
      // Try FMP first
      let profile = await fetchFMPProfile(ticker);

      // Fallback to Alpha Vantage if FMP fails
      if (!profile) {
        profile = await fetchAVAsProfile(ticker);
      }

      if (profile) {
        profiles.set(ticker, profile);
      }
    });

    await Promise.all(fetchPromises);

    // When zero profiles resolve, both API providers are likely down — return 503
    // instead of an empty 200 that looks like "all tickers not found"
    if (profiles.size === 0 && uniqueTickers.length > 0) {
      console.error(
        `Analysis: all ${uniqueTickers.length} ticker lookups failed. ` +
        `FMP and Alpha Vantage may both be unavailable or misconfigured.`
      );
      return NextResponse.json(
        { error: "Could not retrieve market data for any of your tickers. Market data providers may be temporarily unavailable. Please try again in a few minutes." },
        { status: 503 }
      );
    }

    // Compute analysis
    const analysis = computeAnalysis(holdings, profiles, currency);

    return NextResponse.json(analysis);
  } catch (err) {
    console.error("Analysis error:", err);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
