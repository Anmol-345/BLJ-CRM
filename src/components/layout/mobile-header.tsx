"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, Moon, RotateCcw, Settings, Sun, X } from "lucide-react";
import {
  MAIN_NAV_ITEMS,
  MANAGEMENT_NAV_ITEMS,
  resolvePageTitle,
} from "./nav-config";
import { useUiStore } from "@/stores/ui-store";
import { useBusinessStore } from "@/stores/transaction-store";
import { useAdminStore } from "@/stores/admin-store";
import { calculateReconciliationSummary } from "@/lib/calculations/financial";
import { detectLeakageExceptions } from "@/lib/calculations/leakage-detector";
import { enumerateDatesInRange } from "@/lib/calculations/admin-cash";
import { formatINR } from "@/lib/currency";
import { cn } from "@/lib/utils";

export function MobileHeader() {
  const pathname = usePathname();
  const pageTitle = resolvePageTitle(pathname);

  const themeMode = useUiStore((s) => s.themeMode);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const setMobileDrawerOpen = useUiStore((s) => s.setMobileDrawerOpen);
  const selectedDate = useUiStore((s) => s.selectedDate);

  const isAdminRoute = pathname === "/" || pathname.startsWith("/admin");

  const dailyRecords = useBusinessStore((s) => s.dailyRecords);
  const transactions = useBusinessStore((s) => s.transactions);
  const manualBills = useBusinessStore((s) => s.manualBills);

  const adminStores = useAdminStore((s) => s.stores);
  const adminDaily = useAdminStore((s) => s.dailyRecords);
  const adminDigital = useAdminStore((s) => s.digitalCollections);
  const adminClaims = useAdminStore((s) => s.cashDepositClaims);
  const adminLines = useAdminStore((s) => s.bankLines);
  const adminMatches = useAdminStore((s) => s.matches);
  const adminThresholds = useAdminStore((s) => s.leakageThresholds);
  const adminCashConfig = useAdminStore((s) => s.cashConfig);
  const adminDateFrom = useAdminStore((s) => s.dateFrom);
  const adminDateTo = useAdminStore((s) => s.dateTo);
  const adminRefDate = useAdminStore((s) => s.referenceDate);
  const adminOverrides = useAdminStore((s) => s.exceptionStatusOverrides);
  const resetAdminData = useAdminStore((s) => s.resetAdminData);

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const rightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (rightRef.current && !rightRef.current.contains(e.target as Node)) {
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

  const openAdminExceptions = React.useMemo(() => {
    if (!isAdminRoute) return [];
    const expectedDates = enumerateDatesInRange(adminDateFrom, adminDateTo);
    return detectLeakageExceptions({
      stores: adminStores,
      dailyRecords: adminDaily.filter(
        (r) => r.businessDate >= adminDateFrom && r.businessDate <= adminDateTo
      ),
      digitalCollections: adminDigital.filter(
        (c) => c.collectionDate >= adminDateFrom && c.collectionDate <= adminDateTo
      ),
      cashDepositClaims: adminClaims.filter(
        (c) => c.depositDate >= adminDateFrom && c.depositDate <= adminDateTo
      ),
      bankLines: adminLines,
      matches: adminMatches,
      thresholds: adminThresholds,
      cashConfig: adminCashConfig,
      expectedDates,
      referenceDate: adminRefDate,
    })
      .map((e) => ({ ...e, status: adminOverrides[e.id] ?? e.status }))
      .filter((e) => e.status === "open");
  }, [
    isAdminRoute,
    adminStores,
    adminDaily,
    adminDigital,
    adminClaims,
    adminLines,
    adminMatches,
    adminThresholds,
    adminCashConfig,
    adminDateFrom,
    adminDateTo,
    adminRefDate,
    adminOverrides,
  ]);

  return (
    <header className="flex md:hidden sticky top-0 z-30 bg-light-card-surface dark:bg-dark-card-surface border-b border-light-border dark:border-dark-border px-4 py-2 items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Open navigation menu"
          className="w-10 h-10 -ml-1 rounded-[8px] flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div
          className="w-8 h-8 shrink-0 rounded-[6px] bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary"
          aria-hidden="true"
        >
          <span className="text-[12px] font-semibold">BLJ</span>
        </div>
        <div className="min-w-0">
          <p className="text-[15px] font-semibold leading-5 text-light-on-surface dark:text-dark-on-surface truncate">
            BLJ Manager
          </p>
          <p className="text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {pageTitle}
          </p>
        </div>
      </div>

      <div ref={rightRef} className="flex items-center gap-1.5 relative">
        <button
          type="button"
          onClick={() => {
            setProfileOpen(false);
            setNotifOpen((o) => !o);
          }}
          aria-label="Notifications"
          className="relative w-10 h-10 rounded-full bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
        >
          <Bell className="w-[18px] h-[18px]" />
          <span
            className="absolute top-2 right-2 w-2 h-2 rounded-full bg-danger"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          onClick={() => {
            setNotifOpen(false);
            setProfileOpen((o) => !o);
          }}
          aria-label="Profile menu"
          className="w-10 h-10 rounded-full bg-light-primary-container dark:bg-dark-primary-container border border-light-border dark:border-dark-border flex items-center justify-center text-light-on-primary-container dark:text-dark-on-primary-container text-[13px] font-semibold cursor-pointer"
        >
          RK
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-12 w-72 bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border rounded-[12px] p-3.5 shadow-xl z-40 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold">Notifications</span>
              <span className="px-2 py-0.5 rounded-full bg-warning-tint text-warning-ink text-[11px] font-semibold">
                {isAdminRoute
                  ? `${openAdminExceptions.length} Open`
                  : `${recon.pendingCount} Pending`}
              </span>
            </div>
            {isAdminRoute ? (
              openAdminExceptions.slice(0, 3).map((exc) => (
                <Link
                  key={exc.id}
                  href="/admin/dashboard"
                  onClick={() => setNotifOpen(false)}
                  className="p-2.5 rounded-[8px] bg-warning-tint text-warning-ink text-[12px]"
                >
                  <p className="font-semibold">{exc.title}</p>
                  <p className="text-[11px] opacity-90">{exc.date}</p>
                </Link>
              ))
            ) : (
              <>
                {manualBills
                  .filter((b) => b.generatedCount > b.uploadedCount)
                  .map((b) => (
                    <Link
                      key={b.id}
                      href="/operations"
                      onClick={() => setNotifOpen(false)}
                      className="p-2.5 rounded-[8px] bg-warning-tint text-warning-ink text-[12px]"
                    >
                      {b.generatedCount - b.uploadedCount} {b.brand} pending upload (
                      {formatINR(b.generatedAmount - b.uploadedAmount)})
                    </Link>
                  ))}
                <div className="p-2.5 rounded-[8px] bg-light-surface dark:bg-dark-surface-container text-[12px]">
                  Paytm 63585267 settlement matched
                </div>
              </>
            )}
          </div>
        )}

        {profileOpen && (
          <div className="absolute right-0 top-12 w-60 bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border rounded-[12px] p-3.5 shadow-xl z-40 flex flex-col gap-2">
            <div className="pb-2 border-b border-light-border dark:border-dark-border">
              <p className="text-[13px] font-semibold">Rajesh Kumar</p>
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {isAdminRoute
                  ? "Admin Controller • 26 Stores"
                  : "Store Manager • BLJ Retail"}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-[6px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[13px] font-semibold cursor-pointer"
            >
              <span>{themeMode === "dark" ? "Light Mode" : "Dark Mode"}</span>
              {themeMode === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            {isAdminRoute ? (
              <button
                type="button"
                onClick={() => {
                  resetAdminData();
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[6px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[13px] font-semibold text-left cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Admin Demo Data</span>
              </button>
            ) : null}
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
    </header>
  );
}

export function MobileNavDrawer() {
  const pathname = usePathname();
  const open = useUiStore((s) => s.mobileDrawerOpen);
  const setOpen = useUiStore((s) => s.setMobileDrawerOpen);

  if (!open) return null;

  const isRouteActive = (matchPrefix: string) => {
    if (
      matchPrefix === "/admin/dashboard" &&
      (pathname === "/" || pathname === "/admin")
    ) {
      return true;
    }
    return pathname.startsWith(matchPrefix);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 dark:bg-black/60 flex md:hidden"
      onClick={() => setOpen(false)}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation drawer"
        onClick={(e) => e.stopPropagation()}
        className="w-72 max-w-[85vw] h-full bg-light-card-surface dark:bg-dark-card-surface border-r border-light-border dark:border-dark-border p-4 flex flex-col justify-between overflow-y-auto"
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[8px] bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary">
                <span className="text-[15px] font-semibold">BLJ</span>
              </div>
              <div>
                <p className="text-[15px] font-semibold">BLJ Manager</p>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Admin Control
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="px-2.5 text-[11px] font-semibold uppercase tracking-[0.4px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Main Menu
              </span>
              {MAIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.matchPrefix);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] font-semibold",
                      active
                        ? "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                    )}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-col gap-1 pt-2 border-t border-light-border dark:border-dark-border">
              <span className="px-2.5 text-[11px] font-semibold uppercase tracking-[0.4px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Management
              </span>
              {MANAGEMENT_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.matchPrefix);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] font-semibold",
                      active
                        ? "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                    )}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        <div className="pt-3 border-t border-light-border dark:border-dark-border flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center text-[13px] font-semibold">
            RK
          </div>
          <div>
            <p className="text-[13px] font-semibold">Rajesh Kumar</p>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Store Manager
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
