"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Share2 } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import type { PortfolioAnalysis } from "@/types";

type ShareButtonProps = {
  analysis: PortfolioAnalysis;
};

export function ShareButton({ analysis }: ShareButtonProps) {
  const [isSharing, setIsSharing] = useState(false);

  async function handleShare() {
    setIsSharing(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snapshot: analysis }),
      });

      if (!res.ok) {
        throw new Error("Failed to create share link");
      }

      const { id } = await res.json();
      const url = `${window.location.origin}/report/${id}`;

      try {
        await navigator.clipboard.writeText(url);
        toast("Link copied to clipboard", "success");
      } catch {
        toast(`Share link: ${url}`, "success");
      }
    } catch (err) {
      console.error("Share failed:", err);
      toast("Could not create share link. Try again.", "error");
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleShare}
      disabled={isSharing}
    >
      <Share2 size={14} className="mr-1.5" />
      {isSharing ? "Sharing..." : "Share"}
    </Button>
  );
}
