"use client";

import React, { useEffect, useState } from "react";
import { Calendar, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DateRangeFilterProps {
  dateFrom: string;
  dateTo: string;
  onApply: (from: string, to: string) => void;
  onReset: () => void;
  className?: string;
}

const PRESETS = [
  { id: "dec21_28", label: "21–28 Dec", from: "2026-12-21", to: "2026-12-28" },
  { id: "today", label: "Today", from: "2026-12-28", to: "2026-12-28" },
  { id: "yesterday", label: "Yesterday", from: "2026-12-27", to: "2026-12-27" },
  { id: "7d", label: "Last 7d", from: "2026-12-22", to: "2026-12-28" },
  { id: "30d", label: "Last 30d", from: "2026-12-01", to: "2026-12-28" },
] as const;

export function DateRangeFilter({
  dateFrom,
  dateTo,
  onApply,
  onReset,
  className,
}: DateRangeFilterProps) {
  const [draftFrom, setDraftFrom] = useState(dateFrom);
  const [draftTo, setDraftTo] = useState(dateTo);

  useEffect(() => {
    setDraftFrom(dateFrom);
    setDraftTo(dateTo);
  }, [dateFrom, dateTo]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftFrom || !draftTo) return;
    if (draftFrom > draftTo) {
      onApply(draftTo, draftFrom);
      return;
    }
    onApply(draftFrom, draftTo);
  };

  return (
    <form
      onSubmit={handleApply}
      className={cn(
        "flex flex-col lg:flex-row lg:items-center gap-2.5 flex-wrap",
        className
      )}
    >
      {/* Quick Presets */}
      <div className="min-h-9 inline-flex items-center gap-0.5 flex-wrap bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border rounded-[6px] p-1">
        {PRESETS.map((preset) => {
          const active = dateFrom === preset.from && dateTo === preset.to;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setDraftFrom(preset.from);
                setDraftTo(preset.to);
                onApply(preset.from, preset.to);
              }}
              className={cn(
                "h-7 px-2.5 rounded-[4px] text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap",
                active
                  ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                  : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Custom Date Inputs */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:block shrink-0" />
          <Input
            type="date"
            aria-label="Start date"
            value={draftFrom}
            onChange={(e) => setDraftFrom(e.target.value)}
            className="w-[136px] h-9 text-[12px] font-semibold py-1"
          />
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            to
          </span>
          <Input
            type="date"
            aria-label="End date"
            value={draftTo}
            onChange={(e) => setDraftTo(e.target.value)}
            className="w-[136px] h-9 text-[12px] font-semibold py-1"
          />
        </div>

        <Button type="submit" size="sm" className="h-9 px-3.5 text-[13px]">
          Apply
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReset}
          title="Reset duration filter"
          className="h-9 px-3 text-[13px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </Button>
      </div>
    </form>
  );
}
