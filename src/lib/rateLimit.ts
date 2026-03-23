// Token bucket rate limiter for Alpha Vantage (4 req/min, 30s max wait)
const TOKENS_PER_INTERVAL = 4;
const INTERVAL_MS = 60_000;
const MAX_WAIT_MS = 30_000;

let tokens = TOKENS_PER_INTERVAL;
let lastRefill = Date.now();

function refillTokens() {
  const now = Date.now();
  const elapsed = now - lastRefill;
  const newTokens = Math.floor((elapsed / INTERVAL_MS) * TOKENS_PER_INTERVAL);
  if (newTokens > 0) {
    tokens = Math.min(TOKENS_PER_INTERVAL, tokens + newTokens);
    lastRefill = now;
  }
}

export async function acquireToken(): Promise<boolean> {
  refillTokens();

  if (tokens > 0) {
    tokens--;
    return true;
  }

  // Wait for next token
  const waitTime = Math.ceil(
    ((1 - tokens) / TOKENS_PER_INTERVAL) * INTERVAL_MS
  );
  if (waitTime > MAX_WAIT_MS) {
    return false; // Skip — too long
  }

  await new Promise((resolve) => setTimeout(resolve, waitTime));
  refillTokens();

  if (tokens > 0) {
    tokens--;
    return true;
  }

  return false;
}
