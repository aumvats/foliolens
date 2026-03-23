import type { Metadata } from "next";
import { PricingTable } from "@/components/features/PricingTable";
import { BarChart3 } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for FolioLens. Start free, upgrade for saved portfolios, PDF export, and deeper analytics.",
};

export default function PricingPage() {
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
          <nav className="flex items-center gap-4 text-sm" aria-label="Main navigation">
            <Link
              href="/"
              className="text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              Home
            </Link>
            <Link
              href="/auth"
              className="text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-[1120px] mx-auto px-4 py-16">
        <div className="text-center mb-10 animate-fade-in-up">
          <h1 className="text-[28px] font-bold font-heading text-text-primary tracking-[-0.02em] mb-3">
            Simple, transparent pricing
          </h1>
          <p className="text-base text-text-secondary max-w-lg mx-auto">
            Start free. Upgrade when you need saved portfolios, exports, and
            deeper analytics.
          </p>
        </div>

        <PricingTable />
      </main>
    </div>
  );
}
