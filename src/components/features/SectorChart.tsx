"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { CHART_COLORS, formatPct } from "@/lib/utils";
import type { SectorBreakdown } from "@/types";

type SectorChartProps = {
  data: SectorBreakdown[];
  onSectorClick?: (sector: string) => void;
};

export function SectorChart({ data, onSectorClick }: SectorChartProps) {
  if (data.length === 0) return null;

  return (
    <div>
      <h3 className="text-lg font-semibold font-heading text-text-primary mb-3 tracking-[-0.02em]">
        Sector Breakdown
      </h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="weight"
              nameKey="sector"
              cx="50%"
              cy="50%"
              outerRadius={100}
              animationDuration={500}
              animationEasing="ease-out"
              onClick={(_data, index) => onSectorClick?.(data[index].sector)}
              className="cursor-pointer"
            >
              {data.map((_, idx) => (
                <Cell
                  key={idx}
                  fill={CHART_COLORS[idx % CHART_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as SectorBreakdown;
                return (
                  <div className="bg-surface border border-border rounded-md px-3 py-2 shadow-dropdown text-sm">
                    <p className="font-medium text-text-primary">{d.sector}</p>
                    <p className="text-text-secondary">{formatPct(d.weight)}</p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
        {data.map((d, idx) => (
          <button
            key={d.sector}
            onClick={() => onSectorClick?.(d.sector)}
            className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary cursor-pointer transition-colors duration-fast"
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
              }}
            />
            {d.sector} ({formatPct(d.weight)})
          </button>
        ))}
      </div>
    </div>
  );
}
