"use client";

import { AlertTriangle } from "lucide-react";
import type { Warning } from "@/types";
import { formatPct, cn } from "@/lib/utils";

type ConcentrationAlertsProps = {
  warnings: Warning[];
};

export function ConcentrationAlerts({ warnings }: ConcentrationAlertsProps) {
  if (warnings.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold font-heading text-text-primary tracking-[-0.02em]">
        Concentration Alerts
      </h3>
      {warnings.map((w) => (
        <div
          key={w.ticker}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-lg text-sm animate-fade-in-up",
            w.level === "red" && "bg-error/5 text-error border border-error/20",
            w.level === "amber" && "bg-warning/5 text-warning border border-warning/20"
          )}
        >
          <AlertTriangle size={16} />
          <span>
            <span className="font-mono font-semibold">{w.ticker}</span> is{" "}
            {formatPct(w.weight)} of your portfolio
            {w.level === "red"
              ? " — high concentration risk"
              : " — elevated concentration"}
          </span>
        </div>
      ))}
    </div>
  );
}
