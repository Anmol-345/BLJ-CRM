import React from "react";
import { formatINR } from "@/lib/currency";
import { cn } from "@/lib/utils";

interface VarianceIndicatorProps {
  variance: number; // reported - credited (positive = bank shortfall, negative = excess credit)
  variancePercent?: number;
  showZeroAsBalanced?: boolean;
  className?: string;
}

export function VarianceIndicator({
  variance,
  variancePercent,
  showZeroAsBalanced = true,
  className,
}: VarianceIndicatorProps) {
  if (variance === 0 && showZeroAsBalanced) {
    return (
      <span
        className={cn(
          "text-[12px] font-semibold tabular-nums text-success-ink",
          className
        )}
      >
        ₹0 (0%)
      </span>
    );
  }

  const isShortfall = variance > 0;
  const label = isShortfall ? "Short" : "Excess";
  const colorClass = isShortfall
    ? "text-danger-ink"
    : "text-warning-ink";

  return (
    <div className={cn("inline-flex flex-col items-end leading-tight whitespace-nowrap", className)}>
      <span className={cn("text-[13px] font-semibold tabular-nums whitespace-nowrap", colorClass)}>
        {isShortfall ? "-" : "+"}
        {formatINR(Math.abs(variance))}
      </span>
      <span className="text-[11px] font-medium tabular-nums whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
        {typeof variancePercent === "number" ? ` · ${variancePercent}%` : ""}
      </span>
    </div>
  );
}
