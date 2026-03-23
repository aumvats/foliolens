"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { PortfolioCard } from "@/components/features/PortfolioCard";
import { AnalysisView } from "@/components/features/AnalysisView";
import { BarChart3, Plus, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/Toast";
import type { SavedPortfolio, PortfolioAnalysis } from "@/types";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();
  const [portfolios, setPortfolios] = useState<SavedPortfolio[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeAnalysis, setActiveAnalysis] =
    useState<PortfolioAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const loadPortfolios = useCallback(async () => {
    try {
      const res = await fetch("/api/portfolios");
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/auth?redirect=/dashboard");
          return;
        }
        throw new Error("Failed to load portfolios");
      }
      const data = await res.json();
      setPortfolios(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load portfolios"
      );
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadPortfolios();
  }, [loadPortfolios]);

  async function handleReAnalyze(portfolio: SavedPortfolio) {
    setIsAnalyzing(true);
    setActiveAnalysis(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ holdings: portfolio.holdings }),
      });

      if (!res.ok) throw new Error("Analysis failed");

      const analysis: PortfolioAnalysis = await res.json();
      setActiveAnalysis(analysis);
    } catch {
      toast("Analysis failed. Try again.", "error");
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this portfolio?")) return;

    try {
      const res = await fetch(`/api/portfolios/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      setPortfolios((prev) => prev.filter((p) => p.id !== id));
      toast("Portfolio deleted", "success");
    } catch {
      toast("Failed to delete portfolio", "error");
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Nav */}
      <header className="border-b border-border bg-surface">
        <div className="max-w-[1120px] mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <BarChart3 size={20} className="text-accent transition-transform duration-normal group-hover:scale-110" />
            <span className="font-heading font-bold text-text-primary">
              FolioLens
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm" aria-label="Dashboard navigation">
            <Link
              href="/settings"
              className="text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              Settings
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1 text-text-secondary hover:text-text-primary transition-colors duration-fast cursor-pointer"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-[1120px] mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <h1 className="text-[28px] font-bold font-heading text-text-primary tracking-[-0.02em]">
            Dashboard
          </h1>
          <Link href="/">
            <Button size="sm">
              <Plus size={14} className="mr-1.5" />
              New Analysis
            </Button>
          </Link>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-[180px]" />
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <Card className="bg-error/5 border-error/20 animate-fade-in">
            <p className="text-sm text-error">{error}</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={loadPortfolios}
              className="mt-2"
            >
              Retry
            </Button>
          </Card>
        )}

        {/* Empty state */}
        {!isLoading && !error && portfolios.length === 0 && (
          <Card className="text-center py-12 animate-fade-in-up">
            <BarChart3 size={40} className="text-text-secondary/30 mx-auto mb-4" />
            <h3 className="font-semibold font-heading text-text-primary mb-1">
              No saved portfolios
            </h3>
            <p className="text-sm text-text-secondary mb-4">
              Analyze a portfolio first, then save it to track changes over time.
            </p>
            <Link href="/">
              <Button>Start Analysis</Button>
            </Link>
          </Card>
        )}

        {/* Portfolios grid */}
        {!isLoading && portfolios.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {portfolios.map((p) => (
              <PortfolioCard
                key={p.id}
                portfolio={p}
                onReAnalyze={handleReAnalyze}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* Active re-analysis */}
        {isAnalyzing && (
          <div className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-[340px]" />
              <Skeleton className="h-[340px]" />
            </div>
          </div>
        )}

        {activeAnalysis && !isAnalyzing && (
          <div className="mt-8 animate-fade-in-up">
            <AnalysisView
              analysis={activeAnalysis}
              currency="USD"
              showSavePrompt={false}
            />
          </div>
        )}
      </main>
    </div>
  );
}
