"use client";

import React, { useState } from "react";
import { Moon, RotateCcw, Sun } from "lucide-react";
import { useBusinessStore } from "@/stores/transaction-store";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";

export default function SettingsPage() {
  const themeMode = useUiStore((s) => s.themeMode);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const resetUiPrefs = useUiStore((s) => s.resetUiPrefs);
  const resetDemoData = useBusinessStore((s) => s.resetDemoData);

  const [resetDone, setResetDone] = useState(false);

  const handleReset = async () => {
    await resetDemoData();
    resetUiPrefs();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <>
      <section>
        <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px]">
          Settings
        </h1>
        <p className="text-[12px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
          Store #01 preferences, local persistence, and appearance.
        </p>
      </section>

      {resetDone && (
        <div className="px-4 py-2.5 rounded-[8px] bg-success-tint text-success-ink text-[13px] font-semibold">
          Demo ledger, denominations, staff attendance, and UI preferences restored to defaults.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold">Appearance</h2>
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Switch between BLJ Lavender Light and Dark themes.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary text-[13px] font-semibold cursor-pointer shrink-0"
            >
              {themeMode === "dark" ? (
                <>
                  <Sun className="w-4 h-4" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </Card>

        <Card className="p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">Store Profile</h2>
            <StatusBadge tone="success">Active</StatusBadge>
          </div>
          <div className="text-[13px] flex flex-col gap-1.5">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Store Name
              </span>
              <span className="font-semibold">BLJ Retail — Store #01</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Manager
              </span>
              <span className="font-semibold">Rajesh Kumar (RK)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Workbook Period
              </span>
              <span className="font-semibold">December 2026</span>
            </div>
          </div>
        </Card>

        <Card className="p-5 flex flex-col gap-3 md:col-span-2">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-[16px] font-semibold">
                Local Browser Persistence
              </h2>
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Transactions, cash denomination counts, register closures, reconciliation sign-offs, staff attendance, and theme preferences are saved automatically in your browser&apos;s localStorage.
              </p>
            </div>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Data</span>
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
