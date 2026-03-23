"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RefreshCw, Trash2 } from "lucide-react";
import type { SavedPortfolio } from "@/types";

type PortfolioCardProps = {
  portfolio: SavedPortfolio;
  onReAnalyze: (portfolio: SavedPortfolio) => void;
  onDelete: (id: string) => void;
};

export function PortfolioCard({
  portfolio,
  onReAnalyze,
  onDelete,
}: PortfolioCardProps) {
  return (
    <Card className="flex flex-col gap-3 hover:shadow-card-hover animate-fade-in-up">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-text-primary font-heading">
            {portfolio.name}
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            {portfolio.holdings.length} tickers &middot; Last updated{" "}
            {new Date(portfolio.updated_at).toLocaleDateString()}
          </p>
        </div>
        <Badge>{portfolio.holdings.length} positions</Badge>
      </div>

      <div className="flex flex-wrap gap-1">
        {portfolio.holdings.slice(0, 6).map((h) => (
          <span
            key={h.ticker}
            className="text-xs font-mono bg-input-bg px-1.5 py-0.5 rounded text-text-secondary"
          >
            {h.ticker}
          </span>
        ))}
        {portfolio.holdings.length > 6 && (
          <span className="text-xs text-text-secondary">
            +{portfolio.holdings.length - 6} more
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-border">
        <Button
          variant="primary"
          size="sm"
          onClick={() => onReAnalyze(portfolio)}
        >
          <RefreshCw size={13} className="mr-1.5" />
          Re-Analyze
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(portfolio.id)}
          className="text-error hover:text-error"
        >
          <Trash2 size={13} />
        </Button>
      </div>
    </Card>
  );
}
