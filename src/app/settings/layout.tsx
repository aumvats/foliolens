import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your FolioLens account settings, display currency, and password.",
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
