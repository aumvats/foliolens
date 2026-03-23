"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { SectorChart } from "./SectorChart";
import { GeographyChart } from "./GeographyChart";
import { MarketCapChart } from "./MarketCapChart";
import { StockCard } from "./StockCard";
import { ConcentrationAlerts } from "./ConcentrationAlerts";
import { ExportButton } from "./ExportButton";
import { ShareButton } from "./ShareButton";
import { CurrencySelector } from "./CurrencySelector";
import { UpgradeModal } from "./UpgradeModal";
import { AuthModal } from "./AuthModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";
import { Save } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import type { PortfolioAnalysis } from "@/types";

type AnalysisViewProps = {
  analysis: PortfolioAnalysis;
  currency: string;
  onCurrencyChange?: (currency: string) => void;
  showSavePrompt?: boolean;
  readOnly?: boolean;
};

export function AnalysisView({
  analysis,
  currency,
  onCurrencyChange,
  showSavePrompt = true,
  readOnly = false,
}: AnalysisViewProps) {
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [sectorFilter, setSectorFilter] = useState<string | null>(null);

  const filteredPositions = sectorFilter
    ? analysis.positions.filter((p) => p.sector === sectorFilter)
    : analysis.positions;

  async function handleSave() {
    setAuthOpen(true);
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 animate-fade-in">
        <div>
          <h2 className="text-[22px] font-semibold font-heading text-text-primary tracking-[-0.02em]">
            Portfolio Analysis
          </h2>
          <p className="text-sm text-text-secondary">
            {analysis.positions.length} positions &middot;{" "}
            {formatCurrency(analysis.totalValue, currency, true)} total value
          </p>
        </div>
        {!readOnly && (
          <div className="flex items-center gap-2">
            {onCurrencyChange && (
              <CurrencySelector
                value={currency}
                onChange={onCurrencyChange}
              />
            )}
            <ShareButton analysis={analysis} />
            <ExportButton
              analysisElementId="analysis-view"
              plan="free"
              onUpgradeRequired={() => setUpgradeOpen(true)}
            />
          </div>
        )}
      </div>

      {/* Not found warnings */}
      {analysis.notFound.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {analysis.notFound.map((ticker) => (
            <Badge key={ticker} variant="error">
              Unable to fetch {ticker} — check the symbol and try again
            </Badge>
          ))}
        </div>
      )}

      {/* Concentration alerts */}
      <ConcentrationAlerts warnings={analysis.warnings} />

      {/* Charts grid */}
      <div id="analysis-view" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectorChart
            data={analysis.sectors}
            onSectorClick={(sector) =>
              setSectorFilter(sectorFilter === sector ? null : sector)
            }
          />
        </Card>
        <Card>
          <GeographyChart data={analysis.geographies} />
        </Card>
        <Card className="lg:col-span-2">
          <MarketCapChart data={analysis.capTiers} />
        </Card>
      </div>

      {/* Sector filter indicator */}
      {sectorFilter && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-text-secondary">
            Showing positions in:
          </span>
          <Badge>{sectorFilter}</Badge>
          <button
            onClick={() => setSectorFilter(null)}
            className="text-accent text-xs hover:underline cursor-pointer"
          >
            Clear filter
          </button>
        </div>
      )}

      {/* Stock cards */}
      <div>
        <h3 className="text-lg font-semibold font-heading text-text-primary mb-3 tracking-[-0.02em]">
          Positions ({filteredPositions.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 stagger-children">
          {filteredPositions.map((p) => (
            <StockCard
              key={p.ticker}
              position={p}
              currency={currency}
            />
          ))}
        </div>
      </div>

      {/* Save prompt */}
      {showSavePrompt && !readOnly && (
        <Card className="bg-accent/5 border-accent/20 animate-fade-in-up">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-text-primary">
                Track how your exposure changes over time
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Save this portfolio to see drift over time.
              </p>
            </div>
            <Button size="sm" onClick={handleSave}>
              <Save size={14} className="mr-1.5" />
              Save Portfolio
            </Button>
          </div>
        </Card>
      )}

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        feature="PDF Export"
        requiredPlan="pro"
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => {
          setAuthOpen(false);
          toast("Signed in! You can now save portfolios.", "success");
        }}
      />
    </div>
  );
}
