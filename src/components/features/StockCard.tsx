"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tooltip } from "@/components/ui/Tooltip";
import { formatCurrency, formatPct, cn } from "@/lib/utils";
import type { PortfolioPosition } from "@/types";

type StockCardProps = {
  position: PortfolioPosition;
  currency?: string;
};

export function StockCard({ position, currency = "USD" }: StockCardProps) {
  const concentrationColor =
    position.weight > 35
      ? "border-l-error"
      : position.weight > 20
        ? "border-l-warning"
        : "border-l-border";

  return (
    <Card
      className={cn(
        "border-l-4 p-4 hover:shadow-card-hover animate-fade-in-up",
        concentrationColor
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-text-primary">
              {position.ticker}
            </span>
            <Badge>{position.sector}</Badge>
          </div>
          <p className="text-xs text-text-secondary mt-0.5 truncate">
            {position.companyName}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-semibold text-text-primary">
            {formatPct(position.weight)}
          </p>
          <p className="text-xs text-text-secondary">
            {formatCurrency(position.marketValue, currency, true)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-3 text-xs text-text-secondary">
        <span>{position.shares} shares</span>
        <span>{formatCurrency(position.price, currency)}/share</span>
      </div>

      {/* Enrichment fields */}
      <div className="flex items-center gap-3 mt-2 text-xs text-text-secondary">
        <EnrichmentField label="P/E" value={position.pe} />
        <EnrichmentField label="Beta" value={position.beta} />
        <EnrichmentField label="Div Yield" value={position.dividendYield} suffix="%" />
      </div>
    </Card>
  );
}

function EnrichmentField({
  label,
  value,
  suffix = "",
}: {
  label: string;
  value?: number;
  suffix?: string;
}) {
  if (value !== undefined) {
    return (
      <span>
        {label}: {value.toFixed(2)}{suffix}
      </span>
    );
  }

  return (
    <Tooltip content="Additional metrics temporarily unavailable">
      <span className="text-text-secondary/50">
        {label}: &mdash;
      </span>
    </Tooltip>
  );
}
