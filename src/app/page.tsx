"use client";

import { PortfolioInput } from "@/components/features/PortfolioInput";
import { AnalysisView } from "@/components/features/AnalysisView";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAnalysis } from "@/context/AnalysisContext";
import { BarChart3, Shield, Zap, Globe } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const { analysis, isLoading, error, currency, analyze, setCurrency } =
    useAnalysis();

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="border-b border-border bg-surface">
        <div className="max-w-[1120px] mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <BarChart3 size={20} className="text-accent transition-transform duration-normal group-hover:scale-110" />
            <span className="font-heading font-bold text-text-primary">
              FolioLens
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm" aria-label="Main navigation">
            <Link
              href="/pricing"
              className="text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              Pricing
            </Link>
            <Link
              href="/auth"
              className="text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="py-16 px-4 text-center">
          <div className="max-w-[1120px] mx-auto animate-fade-in-up">
            <h1 className="text-[28px] font-bold font-heading text-text-primary tracking-[-0.02em] mb-3">
              See What You Actually Own
            </h1>
            <p className="text-base text-text-secondary max-w-xl mx-auto mb-8">
              Paste your stock tickers and share counts. Get a visual breakdown of
              your concentration by sector, geography, and market cap in under 5
              seconds.
            </p>

            <PortfolioInput
              onAnalyze={(holdings) => analyze(holdings, currency)}
              isLoading={isLoading}
            />

            {error && (
              <div role="alert" className="mt-4 p-3 rounded-lg bg-error/5 border border-error/20 text-sm text-error max-w-2xl mx-auto animate-fade-in">
                {error}
              </div>
            )}
          </div>
        </section>

        {/* Loading state */}
        {isLoading && (
          <section className="max-w-[1120px] mx-auto px-4 pb-16" aria-label="Loading analysis">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-[340px]" />
              <Skeleton className="h-[340px]" />
              <Skeleton className="h-[200px] lg:col-span-2" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[120px]" />
              ))}
            </div>
          </section>
        )}

        {/* Analysis results */}
        {analysis && !isLoading && (
          <section className="max-w-[1120px] mx-auto px-4 pb-16 animate-fade-in-up" aria-label="Portfolio analysis results">
            <AnalysisView
              analysis={analysis}
              currency={currency}
              onCurrencyChange={setCurrency}
            />
          </section>
        )}

        {/* Below fold — value props (only show when no analysis) */}
        {!analysis && !isLoading && (
          <section className="py-16 px-4 border-t border-border" aria-label="Features">
            <div className="max-w-[1120px] mx-auto">
              <h2 className="text-[22px] font-semibold font-heading text-text-primary text-center mb-10 tracking-[-0.02em]">
                Portfolio clarity in seconds
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 stagger-children">
                <ValueProp
                  icon={<Zap size={24} />}
                  title="Instant Analysis"
                  description="Type tickers, see charts. Full exposure breakdown in under 5 seconds for 15 positions."
                />
                <ValueProp
                  icon={<Shield size={24} />}
                  title="Zero Data Sharing"
                  description="No brokerage connections. No account linking. Your portfolio data stays in your browser."
                />
                <ValueProp
                  icon={<Globe size={24} />}
                  title="Full Exposure View"
                  description="Sector concentration, geographic diversification, and market cap distribution — all in one dashboard."
                />
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function ValueProp({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center animate-fade-in-up">
      <div className="mx-auto w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent mb-3">
        {icon}
      </div>
      <h3 className="font-semibold font-heading text-text-primary mb-1">
        {title}
      </h3>
      <p className="text-sm text-text-secondary leading-relaxed">
        {description}
      </p>
    </div>
  );
}
