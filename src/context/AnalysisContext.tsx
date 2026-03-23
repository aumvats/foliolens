"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Holding, PortfolioAnalysis } from "@/types";

type AnalysisState = {
  holdings: Holding[];
  analysis: PortfolioAnalysis | null;
  isLoading: boolean;
  error: string | null;
  currency: string;
};

type AnalysisContextType = AnalysisState & {
  analyze: (holdings: Holding[], currency?: string) => Promise<void>;
  setAnalysis: (analysis: PortfolioAnalysis | null) => void;
  setCurrency: (currency: string) => void;
  reset: () => void;
};

const AnalysisContext = createContext<AnalysisContextType | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AnalysisState>({
    holdings: [],
    analysis: null,
    isLoading: false,
    error: null,
    currency: "USD",
  });

  const analyze = useCallback(
    async (holdings: Holding[], currency?: string) => {
      setState((prev) => ({
        ...prev,
        holdings,
        isLoading: true,
        error: null,
      }));

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            holdings,
            currency: currency || state.currency,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(
            errData.error || `Analysis failed (${res.status})`
          );
        }

        const analysis: PortfolioAnalysis = await res.json();

        setState((prev) => ({
          ...prev,
          analysis,
          isLoading: false,
        }));

        // Save to localStorage for anonymous users
        try {
          localStorage.setItem(
            "flio_last_analysis",
            JSON.stringify(analysis)
          );
        } catch {
          // Safari private mode or quota exceeded
        }
      } catch (err) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error:
            err instanceof Error ? err.message : "Analysis failed. Please try again.",
        }));
      }
    },
    [state.currency]
  );

  const setAnalysis = useCallback(
    (analysis: PortfolioAnalysis | null) => {
      setState((prev) => ({ ...prev, analysis }));
    },
    []
  );

  const setCurrency = useCallback((currency: string) => {
    setState((prev) => ({ ...prev, currency }));
  }, []);

  const reset = useCallback(() => {
    setState({
      holdings: [],
      analysis: null,
      isLoading: false,
      error: null,
      currency: state.currency,
    });
  }, [state.currency]);

  return (
    <AnalysisContext.Provider
      value={{ ...state, analyze, setAnalysis, setCurrency, reset }}
    >
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const ctx = useContext(AnalysisContext);
  if (!ctx)
    throw new Error("useAnalysis must be used within AnalysisProvider");
  return ctx;
}
