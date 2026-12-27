"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Moon, Search, Settings, Sun, CheckCircle2 } from "lucide-react";
import { resolvePageTitle } from "./nav-config";
import { useUiStore } from "@/stores/ui-store";
import { useBusinessStore } from "@/stores/transaction-store";
import { calculateReconciliationSummary } from "@/lib/calculations/financial";
import { formatINR, formatSignedINR } from "@/lib/currency";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const pageTitle = resolvePageTitle(pathname);

  const themeMode = useUiStore((s) => s.themeMode);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const globalSearch = useUiStore((s) => s.globalSearch);
  const setGlobalSearch = useUiStore((s) => s.setGlobalSearch);
  const selectedDate = useUiStore((s) => s.selectedDate);

  const dailyRecords = useBusinessStore((s) => s.dailyRecords);
  const transactions = useBusinessStore((s) => s.transactions);
  const manualBills = useBusinessStore((s) => s.manualBills);

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const activeRecord =
    dailyRecords.find((r) => r.date === selectedDate) ??
    dailyRecords[dailyRecords.length - 1];
  const recon = calculateReconciliationSummary(
    activeRecord,
    transactions,
    manualBills,
    dailyRecords
  );

  const pendingManualBills = manualBills.filter(
    (b) => b.generatedCount > b.uploadedCount
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pathname.startsWith("/transactions")) {
      router.push("/transactions");
    }
  };

  return (
    <header className="hidden md:flex sticky top-0 z-30 bg-light-card-surface dark:bg-dark-card-surface border-b border-light-border dark:border-dark-border px-6 lg:px-8 py-3 items-center justify-between gap-4">
      <div className="flex items-center gap-2 text-[13px] min-w-0">
        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
          BLJ Business Manager
        </span>
        <span
          className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
          aria-hidden="true"
        >
          /
        </span>
        <span className="font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
          {pageTitle}
        </span>
      </div>

      <div ref={containerRef} className="flex items-center gap-3 relative">
        <form onSubmit={handleSearchSubmit} className="relative w-56 lg:w-64">
          <Search
            className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search records, bills, accounts..."
            aria-label="Global search"
            className="w-full pl-9 pr-3 py-1.5 rounded-full bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border text-[12px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-outline dark:focus:border-dark-outline focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </form>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setNotifOpen((o) => !o);
            }}
            aria-label="Notifications"
            className="relative w-9 h-9 rounded-full bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:border-light-border-strong dark:hover:border-dark-border-strong transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {(pendingManualBills.length > 0 ||
              Math.abs(recon.cashDifference) >= 1) && (
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger"
                aria-hidden="true"
              />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border rounded-[12px] p-4 shadow-xl z-40 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-semibold">Notifications</p>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  Store #01
                </span>
              </div>
              {pendingManualBills.map((b) => (
                <Link
                  key={b.id}
                  href="/operations"
                  onClick={() => setNotifOpen(false)}
                  className="p-2.5 rounded-[8px] bg-warning-tint text-warning-ink text-[12px] hover:opacity-90 transition-opacity"
                >
                  {b.generatedCount - b.uploadedCount} {b.brand} pending upload (
                  {formatINR(b.generatedAmount - b.uploadedAmount)})
                </Link>
              ))}
              {Math.abs(recon.cashDifference) >= 1 && !activeRecord.isVerified && (
                <Link
                  href="/reconciliation"
                  onClick={() => setNotifOpen(false)}
                  className="p-2.5 rounded-[8px] bg-danger-tint text-danger-ink text-[12px] hover:opacity-90 transition-opacity tabular-nums"
                >
                  Cash variance {formatSignedINR(recon.cashDifference, { showPlus: true })} on{" "}
                  {activeRecord.date}
                </Link>
              )}
              <div className="p-2.5 rounded-[8px] bg-light-surface dark:bg-dark-surface-container text-[12px] text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                <span>Paytm 63585267 settlement matched</span>
              </div>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            themeMode === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          className="w-9 h-9 rounded-full bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:border-light-border-strong dark:hover:border-dark-border-strong transition-colors cursor-pointer"
        >
          {themeMode === "dark" ? (
            <Sun className="w-[18px] h-[18px]" />
          ) : (
            <Moon className="w-[18px] h-[18px]" />
          )}
        </button>

        {/* Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setProfileOpen((o) => !o);
            }}
            aria-label="User profile menu"
            className="w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container border border-light-border dark:border-dark-border flex items-center justify-center text-light-on-primary-container dark:text-dark-on-primary-container text-[13px] font-semibold cursor-pointer"
          >
            RK
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border rounded-[12px] p-3 shadow-xl z-40 flex flex-col gap-2">
              <div className="pb-2 border-b border-light-border dark:border-dark-border">
                <p className="text-[13px] font-semibold">Rajesh Kumar</p>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Store Manager • Store #01
                </p>
              </div>
              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-2.5 py-2 rounded-[6px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[13px] font-semibold"
              >
                <Settings className="w-4 h-4" />
                <span>Store Settings</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
