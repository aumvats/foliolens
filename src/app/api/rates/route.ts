import { NextResponse } from "next/server";
import { fetchRates } from "@/lib/api/frankfurter";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get("base") || "USD";

  try {
    const rates = await fetchRates(base);

    if (!rates) {
      return NextResponse.json(
        { error: "Currency conversion unavailable" },
        { status: 503 }
      );
    }

    return NextResponse.json(rates);
  } catch (err) {
    console.error("Rates error:", err);
    return NextResponse.json(
      { error: "Failed to fetch exchange rates" },
      { status: 500 }
    );
  }
}
