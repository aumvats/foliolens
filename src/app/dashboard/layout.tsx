import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "View and manage your saved portfolios. Track exposure changes over time.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
