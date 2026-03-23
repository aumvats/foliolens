import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in or create a FolioLens account to save portfolios and track exposure changes over time.",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
