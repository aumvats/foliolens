import { NextResponse } from "next/server";
import { fetchAVOverview } from "@/lib/api/alphavantage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await params;

  if (!symbol) {
    return NextResponse.json(
      { error: "Symbol required" },
      { status: 400 }
    );
  }

  try {
    const enrichment = await fetchAVOverview(symbol.toUpperCase());

    if (!enrichment) {
      return NextResponse.json(
        { error: "Enrichment data unavailable" },
        { status: 404 }
      );
    }

    return NextResponse.json(enrichment);
  } catch (err) {
    console.error(`Enrichment error for ${symbol}:`, err);
    return NextResponse.json(
      { error: "Enrichment failed" },
      { status: 500 }
    );
  }
}
