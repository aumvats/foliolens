"use client";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Sparkles } from "lucide-react";

type UpgradeModalProps = {
  open: boolean;
  onClose: () => void;
  feature: string;
  requiredPlan?: "pro" | "advisor";
};

const PLAN_PRICES = { pro: "$9/mo", advisor: "$29/mo" };

export function UpgradeModal({
  open,
  onClose,
  feature,
  requiredPlan = "pro",
}: UpgradeModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Upgrade Required">
      <div className="text-center py-4">
        <div className="mx-auto w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
          <Sparkles size={24} className="text-accent" />
        </div>
        <p className="text-sm text-text-primary mb-2">
          <span className="font-semibold">{feature}</span> is available on the{" "}
          <span className="capitalize font-semibold">{requiredPlan}</span> plan.
        </p>
        <p className="text-2xl font-heading font-bold text-primary mb-4">
          {PLAN_PRICES[requiredPlan]}
        </p>
        <Button
          onClick={() => {
            window.location.href = "/pricing";
          }}
          className="w-full"
        >
          View Plans
        </Button>
        <button
          onClick={onClose}
          className="mt-3 text-sm text-text-secondary hover:text-text-primary cursor-pointer"
        >
          Maybe later
        </button>
      </div>
    </Modal>
  );
}
