import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CapTier } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  value: number,
  currency = "USD",
  compact = false
): string {
  if (compact) {
    if (value >= 1_000_000_000_000)
      return `${(value / 1_000_000_000_000).toFixed(1)}T`;
    if (value >= 1_000_000_000)
      return `${(value / 1_000_000_000).toFixed(1)}B`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPct(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function capTier(mktCap: number): CapTier {
  if (mktCap > 200_000_000_000) return "Mega";
  if (mktCap > 10_000_000_000) return "Large";
  if (mktCap > 2_000_000_000) return "Mid";
  return "Small";
}

export const CHART_COLORS = [
  "#2563EB",
  "#7C3AED",
  "#059669",
  "#D97706",
  "#DC2626",
  "#0891B2",
  "#4F46E5",
  "#CA8A04",
];
