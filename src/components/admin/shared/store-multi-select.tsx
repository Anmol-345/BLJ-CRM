"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Store as StoreIcon } from "lucide-react";
import type { Store } from "@/models/admin";
import { cn } from "@/lib/utils";
import { SearchInput } from "@/components/shared/search-input";

interface StoreMultiSelectProps {
  stores: Store[];
  selectedStoreIds: string[];
  onChange: (ids: string[]) => void;
  label?: string;
  className?: string;
}

export function StoreMultiSelect({
  stores,
  selectedStoreIds,
  onChange,
  label = "Stores",
  className,
}: StoreMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const filtered = stores.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.code.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.location.toLowerCase().includes(q)
    );
  });

  const toggleStore = (id: string) => {
    if (selectedStoreIds.includes(id)) {
      onChange(selectedStoreIds.filter((s) => s !== id));
    } else {
      onChange([...selectedStoreIds, id]);
    }
  };

  const summaryLabel = (() => {
    if (selectedStoreIds.length === 0) return `All ${stores.length} Stores`;
    if (selectedStoreIds.length === 1) {
      const found = stores.find((s) => s.id === selectedStoreIds[0]);
      return found ? `${found.code} (${found.location})` : "1 Store";
    }
    const codes = selectedStoreIds
      .slice(0, 2)
      .map((id) => stores.find((s) => s.id === id)?.code ?? id);
    return selectedStoreIds.length <= 2
      ? codes.join(", ")
      : `${codes.join(", ")} +${selectedStoreIds.length - 2}`;
  })();

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`${label}: ${summaryLabel}`}
        className="h-9 px-3 rounded-[6px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border hover:border-light-border-strong dark:hover:border-dark-border-strong flex items-center gap-2 text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
      >
        <StoreIcon className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
        <span className="truncate max-w-[190px]">{summaryLabel}</span>
        <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 mt-1.5 w-72 z-40 rounded-[12px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border shadow-lg p-3 flex flex-col gap-2.5">
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter store code or city..."
            className="h-8 text-[12px]"
          />

          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => onChange(["store_blj"])}
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
            >
              BLJ Only
            </button>
            <button
              type="button"
              onClick={() => onChange(["store_blj", "store_ldm", "store_knp"])}
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
            >
              Top 3 Hubs
            </button>
          </div>

          <div className="max-h-56 overflow-y-auto flex flex-col gap-1 pr-1">
            {filtered.map((store) => {
              const checked =
                selectedStoreIds.length === 0 ||
                selectedStoreIds.includes(store.id);
              const explicitChecked = selectedStoreIds.includes(store.id);
              return (
                <button
                  key={store.id}
                  type="button"
                  onClick={() => toggleStore(store.id)}
                  className={cn(
                    "w-full px-2.5 py-1.5 rounded-[8px] flex items-center justify-between gap-2 text-left text-[12px] transition-colors cursor-pointer",
                    explicitChecked
                      ? "bg-light-primary-container dark:bg-dark-primary-container text-light-on-surface dark:text-dark-on-surface"
                      : "hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                  )}
                >
                  <div className="min-w-0">
                    <span className="font-semibold font-mono">{store.code}</span>
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1.5 truncate">
                      {store.location}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0",
                      explicitChecked
                        ? "bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-light-on-primary dark:text-dark-on-primary"
                        : checked && selectedStoreIds.length === 0
                        ? "border-light-border-strong dark:border-dark-border-strong bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary"
                        : "border-light-border dark:border-dark-border"
                    )}
                  >
                    {(explicitChecked || selectedStoreIds.length === 0) && (
                      <Check className="w-3 h-3" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
