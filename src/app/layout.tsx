import type { Metadata } from "next";
import { DM_Sans, Inter, JetBrains_Mono } from "next/font/google";
import { AnalysisProvider } from "@/context/AnalysisContext";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "FolioLens — See What You Actually Own",
    template: "%s | FolioLens",
  },
  description:
    "Instant portfolio exposure analysis. Paste your tickers, see your concentration by sector, geography, and market cap in under 5 seconds.",
  keywords: [
    "portfolio analysis",
    "stock exposure",
    "sector breakdown",
    "geographic diversification",
    "market cap distribution",
    "portfolio concentration",
    "investment analysis",
    "stock portfolio",
  ],
  openGraph: {
    title: "FolioLens — See What You Actually Own",
    description:
      "Instant portfolio exposure analysis for retail investors and financial advisors. Sector, geography, and market cap breakdown in under 5 seconds.",
    type: "website",
    siteName: "FolioLens",
  },
  twitter: {
    card: "summary_large_image",
    title: "FolioLens — See What You Actually Own",
    description:
      "Instant portfolio exposure analysis. Paste your tickers, see your concentration by sector, geography, and market cap in under 5 seconds.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-bg font-body text-text-primary text-sm leading-relaxed antialiased">
        <AnalysisProvider>
          {children}
          <ToastProvider />
        </AnalysisProvider>
      </body>
    </html>
  );
}
