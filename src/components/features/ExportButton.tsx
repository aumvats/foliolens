"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Download } from "lucide-react";
import { toast } from "@/components/ui/Toast";

type ExportButtonProps = {
  analysisElementId: string;
  plan?: "free" | "pro" | "advisor";
  onUpgradeRequired?: () => void;
};

export function ExportButton({
  analysisElementId,
  plan = "free",
  onUpgradeRequired,
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  async function handleExport() {
    if (plan === "free") {
      onUpgradeRequired?.();
      return;
    }

    setIsExporting(true);
    try {
      const { generatePDF } = await import("@/lib/pdf");
      await generatePDF(analysisElementId);
      toast("PDF downloaded", "success");
    } catch (err) {
      console.error("Export failed:", err);
      toast("Export failed — try refreshing the page.", "error");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleExport}
      disabled={isExporting}
    >
      <Download size={14} className="mr-1.5" />
      {isExporting ? "Exporting..." : "Export PDF"}
    </Button>
  );
}
