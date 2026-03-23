import { cacheGet, cacheSet, TTL_1H } from "@/lib/cache";

const BASE_URL = "https://api.frankfurter.app";

export type ExchangeRates = Record<string, number>;

export async function fetchRates(
  base = "USD"
): Promise<ExchangeRates | null> {
  const cacheKey = `fx:${base}`;
  const cached = cacheGet<ExchangeRates>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(
      `${BASE_URL}/latest?base=${encodeURIComponent(base)}&symbols=EUR,GBP,JPY,CAD,AUD,CHF`
    );

    if (!res.ok) {
      console.error(`Frankfurter error: ${res.status}`);
      return null;
    }

    const data = await res.json();
    const rates: ExchangeRates = { [base]: 1, ...data.rates };

    cacheSet(cacheKey, rates, TTL_1H);
    return rates;
  } catch (err) {
    console.error("Frankfurter fetch failed:", err);
    return null;
  }
}
