"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { parseInput } from "@/lib/analysis";
import type { Holding } from "@/types";
import { TrendingUp } from "lucide-react";

type PortfolioInputProps = {
  onAnalyze: (holdings: Holding[]) => void;
  initialValue?: string;
  isLoading: boolean;
};

export function PortfolioInput({
  onAnalyze,
  initialValue = "",
  isLoading,
}: PortfolioInputProps) {
  const [input, setInput] = useState(initialValue);
  const [errors, setErrors] = useState<string[]>([]);

  function handleSubmit() {
    setErrors([]);

    if (!input.trim()) {
      setErrors(["Please enter your holdings"]);
      return;
    }

    const { holdings, errors: parseErrors } = parseInput(input);

    if (parseErrors.length > 0) {
      setErrors(parseErrors);
    }

    if (holdings.length === 0) {
      setErrors([
        'Could not parse your holdings. Use format: TICKER QUANTITY, separated by commas or newlines.',
      ]);
      return;
    }

    if (holdings.length > 50) {
      setErrors(["Free tier supports up to 15 tickers. Pro supports up to 50."]);
      return;
    }

    // Check daily limit for anonymous users (after validation so failed parses don't count)
    try {
      const today = new Date().toISOString().split("T")[0];
      const storedDate = localStorage.getItem("flio_date");
      let count = parseInt(localStorage.getItem("flio_count") || "0", 10);

      if (storedDate !== today) {
        count = 0;
        localStorage.setItem("flio_date", today);
      }

      if (count >= 3) {
        setErrors(["You've used your 3 free analyses today. Sign up for unlimited access."]);
        return;
      }

      localStorage.setItem("flio_count", String(count + 1));
    } catch {
      // localStorage unavailable — proceed anyway
    }

    onAnalyze(holdings);
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="AAPL 50, MSFT 30, GOOGL 20, JPM 40, JNJ 25..."
        className="w-full min-h-[140px] p-4 rounded-lg bg-surface border border-border text-sm font-mono text-text-primary placeholder:text-text-secondary/50 resize-y focus:outline-none focus:ring-[3px] focus:ring-accent/15 focus:border-accent transition-all duration-normal hover:border-input-border shadow-card"
        disabled={isLoading}
      />

      {errors.length > 0 && (
        <div className="mt-2 space-y-1">
          {errors.map((err, i) => (
            <p key={i} className="text-sm text-error">
              {err}
            </p>
          ))}
        </div>
      )}

      <div className="mt-4 flex justify-center">
        <Button
          onClick={handleSubmit}
          disabled={isLoading || !input.trim()}
          className="min-w-[160px]"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <TrendingUp size={16} />
              Analyze
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
