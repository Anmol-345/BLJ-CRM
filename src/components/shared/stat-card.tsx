import * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconBgClass: string;
  badge?: React.ReactNode;
  caption?: string;
  valueClassName?: string;
}

export function StatCard({
  label,
  value,
  icon,
  iconBgClass,
  badge,
  caption,
  valueClassName,
}: StatCardProps) {
  return (
    <Card className="h-full p-3.5 md:p-4 rounded-[12px] md:rounded-[12px] flex flex-col justify-between gap-2.5 md:gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {label}
        </span>
        <div
          className={cn(
            "w-7 h-7 md:w-9 md:h-9 rounded-[6px] md:rounded-[8px] flex items-center justify-center shrink-0",
            iconBgClass
          )}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>
      <div>
        <p
          className={cn(
            "text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px] tracking-[-0.4px] md:tracking-[-0.5px] tabular-nums text-light-on-surface dark:text-dark-on-surface",
            valueClassName
          )}
        >
          {value}
        </p>
        {(badge || caption) && (
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {badge}
            {caption ? (
              <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {caption}
              </span>
            ) : null}
          </div>
        )}
      </div>
    </Card>
  );
}
