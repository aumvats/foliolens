import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shared Report",
  description: "View a shared portfolio exposure analysis on FolioLens.",
};

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
