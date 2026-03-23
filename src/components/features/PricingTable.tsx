"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

type PlanFeature = {
  name: string;
  free: boolean | string;
  pro: boolean | string;
  advisor: boolean | string;
};

const FEATURES: PlanFeature[] = [
  { name: "Analyses per day", free: "3", pro: "Unlimited", advisor: "Unlimited" },
  { name: "Tickers per analysis", free: "15", pro: "50", advisor: "200" },
  { name: "Sector & geography charts", free: true, pro: true, advisor: true },
  { name: "Market cap distribution", free: false, pro: true, advisor: true },
  { name: "Valuation metrics (P/E, beta, yield)", free: false, pro: true, advisor: true },
  { name: "Save portfolios", free: false, pro: "5", advisor: "50" },
  { name: "Change tracking over time", free: false, pro: true, advisor: true },
  { name: "PDF & PNG export", free: false, pro: true, advisor: true },
  { name: "Preferred display currency", free: false, pro: true, advisor: true },
  { name: "Shareable report links", free: "7-day expiry", pro: true, advisor: true },
  { name: "White-label reports", free: false, pro: false, advisor: true },
  { name: "Batch analysis", free: false, pro: false, advisor: true },
];

const PLANS = [
  { name: "Free", price: "$0", period: "forever", highlight: false },
  { name: "Pro", price: "$9", period: "/month", highlight: true },
  { name: "Advisor", price: "$29", period: "/month", highlight: false },
];

export function PricingTable() {
  return (
    <div>
      {/* Plan headers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {PLANS.map((plan) => (
          <Card
            key={plan.name}
            className={cn(
              "text-center hover:shadow-card-hover",
              plan.highlight && "border-accent border-2 relative",
              !plan.highlight && "hover:border-accent/30"
            )}
          >
            {plan.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-white text-xs px-3 py-0.5 rounded-full font-medium">
                Most Popular
              </span>
            )}
            <h3 className="text-lg font-semibold font-heading text-text-primary">
              {plan.name}
            </h3>
            <div className="mt-2">
              <span className="text-3xl font-bold font-heading text-primary">
                {plan.price}
              </span>
              <span className="text-sm text-text-secondary">
                {plan.period}
              </span>
            </div>
            <Button
              variant={plan.highlight ? "primary" : "secondary"}
              className="w-full mt-4"
            >
              {plan.name === "Free" ? "Get Started" : `Start ${plan.name}`}
            </Button>
          </Card>
        ))}
      </div>

      {/* Feature matrix */}
      <Card className="overflow-x-auto">
        <table className="w-full text-sm min-w-[480px]">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 pr-4 font-medium text-text-secondary">
                Feature
              </th>
              <th className="text-center py-3 px-2 font-medium text-text-secondary">
                Free
              </th>
              <th className="text-center py-3 px-2 font-medium text-accent">
                Pro
              </th>
              <th className="text-center py-3 px-2 font-medium text-text-secondary">
                Advisor
              </th>
            </tr>
          </thead>
          <tbody>
            {FEATURES.map((f) => (
              <tr key={f.name} className="border-b border-border/50 hover:bg-input-bg/50 transition-colors duration-fast">
                <td className="py-3 pr-4 text-text-primary">{f.name}</td>
                <FeatureCell value={f.free} />
                <FeatureCell value={f.pro} />
                <FeatureCell value={f.advisor} />
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function FeatureCell({ value }: { value: boolean | string }) {
  if (typeof value === "string") {
    return (
      <td className="text-center py-3 px-2 text-xs text-text-primary font-medium">
        {value}
      </td>
    );
  }
  return (
    <td className="text-center py-3 px-2">
      {value ? (
        <Check size={16} className="inline text-success" />
      ) : (
        <X size={16} className="inline text-text-secondary/30" />
      )}
    </td>
  );
}
