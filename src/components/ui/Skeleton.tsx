import { cn } from "@/lib/utils";

type SkeletonProps = {
  className?: string;
};

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "rounded-md bg-gradient-to-r from-input-bg via-border/40 to-input-bg bg-[length:200%_100%] animate-shimmer",
        className
      )}
    />
  );
}
