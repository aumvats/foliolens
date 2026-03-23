"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatPct } from "@/lib/utils";
import type { GeoBreakdown } from "@/types";

type GeographyChartProps = {
  data: GeoBreakdown[];
};

export function GeographyChart({ data }: GeographyChartProps) {
  if (data.length === 0) return null;

  return (
    <div>
      <h3 className="text-lg font-semibold font-heading text-text-primary mb-3 tracking-[-0.02em]">
        Geography Breakdown
      </h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 0, right: 20, top: 5, bottom: 5 }}>
            <XAxis
              type="number"
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fontSize: 12, fill: "#64748B" }}
            />
            <YAxis
              type="category"
              dataKey="country"
              width={80}
              tick={{ fontSize: 12, fill: "#0F172A" }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as GeoBreakdown;
                return (
                  <div className="bg-surface border border-border rounded-md px-3 py-2 shadow-dropdown text-sm">
                    <p className="font-medium text-text-primary">{d.country}</p>
                    <p className="text-text-secondary">{formatPct(d.weight)}</p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="weight"
              fill="#2563EB"
              radius={[0, 4, 4, 0]}
              animationDuration={500}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
