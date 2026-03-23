"use client";

import { useEffect, useState, use } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { AnalysisView } from "@/components/features/AnalysisView";
import { BarChart3, AlertCircle, Clock } from "lucide-react";
import Link from "next/link";
import type { PortfolioAnalysis } from "@/types";

export default function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [analysis, setAnalysis] = useState<PortfolioAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReport() {
      try {
        const res = await fetch(`/api/reports/${id}`);

        if (res.status === 410) {
          setError("expired");
          return;
        }

        if (!res.ok) {
          setError("not_found");
          return;
        }

        const data = await res.json();
        setAnalysis(data.snapshot);
      } catch {
        setError("failed");
      } finally {
        setIsLoading(false);
      }
    }

    loadReport();
  }, [id]);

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
          <Link
            href="/"
            className="text-sm text-accent hover:underline transition-colors duration-fast"
          >
            Create your own analysis &rarr;
          </Link>
        </div>
      </header>

      <main className="max-w-[1120px] mx-auto px-4 py-8">
        {/* Loading */}
        {isLoading && (
          <div className="space-y-6">
            <Skeleton className="h-10 w-64" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-[340px]" />
              <Skeleton className="h-[340px]" />
            </div>
          </div>
        )}

        {/* Expired */}
        {error === "expired" && (
          <Card className="text-center py-12 max-w-md mx-auto animate-fade-in-up">
            <Clock size={40} className="text-warning mx-auto mb-4" />
            <h2 className="text-lg font-semibold font-heading text-text-primary mb-2">
              This report has expired
            </h2>
            <p className="text-sm text-text-secondary mb-4">
              Shared reports expire after 7 days. Create a new analysis to share fresh results.
            </p>
            <Link href="/">
              <Button>Create New Analysis</Button>
            </Link>
          </Card>
        )}

        {/* Not found */}
        {(error === "not_found" || error === "failed") && (
          <Card className="text-center py-12 max-w-md mx-auto animate-fade-in-up">
            <AlertCircle size={40} className="text-error mx-auto mb-4" />
            <h2 className="text-lg font-semibold font-heading text-text-primary mb-2">
              Report not found
            </h2>
            <p className="text-sm text-text-secondary mb-4">
              This report doesn&apos;t exist or could not be loaded.
            </p>
            <Link href="/">
              <Button>Go to FolioLens</Button>
            </Link>
          </Card>
        )}

        {/* Report content */}
        {analysis && !isLoading && (
          <div className="animate-fade-in-up">
            <AnalysisView
              analysis={analysis}
              currency={analysis.currency}
              readOnly
              showSavePrompt={false}
            />
          </div>
        )}
      </main>
    </div>
  );
}
