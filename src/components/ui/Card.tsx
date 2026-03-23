import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "bg-surface rounded-lg shadow-card border border-border p-6",
        "transition-shadow duration-normal ease-out",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
