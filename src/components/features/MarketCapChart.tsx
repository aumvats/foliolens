"use client";

import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { CHART_COLORS, formatPct } from "@/lib/utils";
import type { CapBreakdown } from "@/types";

type MarketCapChartProps = {
  data: CapBreakdown[];
};

const TIER_COLORS: Record<string, string> = {
  Mega: CHART_COLORS[0],
  Large: CHART_COLORS[1],
  Mid: CHART_COLORS[2],
  Small: CHART_COLORS[3],
};

export function MarketCapChart({ data }: MarketCapChartProps) {
  if (data.length === 0) return null;

  const chartData = data.map((d) => ({
    ...d,
    fill: TIER_COLORS[d.tier] || CHART_COLORS[4],
  }));

  return (
    <div>
      <h3 className="text-lg font-semibold font-heading text-text-primary mb-3 tracking-[-0.02em]">
        Market Cap Distribution
      </h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="30%"
            outerRadius="90%"
            data={chartData}
            startAngle={180}
            endAngle={-180}
          >
            <RadialBar
              dataKey="weight"
              animationDuration={500}
              cornerRadius={4}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as CapBreakdown;
                return (
                  <div className="bg-surface border border-border rounded-md px-3 py-2 shadow-dropdown text-sm">
                    <p className="font-medium text-text-primary">{d.tier} Cap</p>
                    <p className="text-text-secondary">{formatPct(d.weight)}</p>
                  </div>
                );
              }}
            />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
        {data.map((d) => (
          <div
            key={d.tier}
            className="flex items-center gap-1.5 text-xs text-text-secondary"
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: TIER_COLORS[d.tier] || CHART_COLORS[4] }}
            />
            {d.tier} ({formatPct(d.weight)})
          </div>
        ))}
      </div>
    </div>
  );
}
