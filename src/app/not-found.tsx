import { Button } from "@/components/ui/Button";
import { BarChart3 } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <BarChart3 size={40} className="text-text-secondary/30 mx-auto mb-4" />
        <h2 className="text-lg font-semibold font-heading text-text-primary mb-2">
          Page not found
        </h2>
        <p className="text-sm text-text-secondary mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link href="/">
          <Button>Go to FolioLens</Button>
        </Link>
      </div>
    </div>
  );
}
