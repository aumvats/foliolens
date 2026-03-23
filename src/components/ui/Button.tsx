"use client";

import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-md cursor-pointer",
        "transition-all duration-normal ease-out",
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent/20",
        "active:scale-[0.97]",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
        size === "sm" && "h-8 px-3 text-[13px]",
        size === "md" && "h-9 px-4 text-sm",
        variant === "primary" &&
          "bg-accent text-white hover:bg-primary shadow-sm hover:shadow-md",
        variant === "secondary" &&
          "bg-input-bg text-text-primary border border-input-border hover:bg-border hover:border-border",
        variant === "ghost" &&
          "text-text-secondary hover:text-text-primary hover:bg-input-bg",
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
