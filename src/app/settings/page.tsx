"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";

export default function SettingsPage() {
  const themeMode = useUiStore((s) => s.themeMode);
  const toggleTheme = useUiStore((s) => s.toggleTheme);

  return (
    <>
      <section>
        <h1 className="text-[22px] md:text-[28px] font-bold leading-7 md:leading-[34px]">
          Settings
        </h1>
        <p className="text-[12px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
          Store #01 preferences and appearance.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-semibold">Appearance</h2>
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Switch between BLJ Lavender Light and Dark themes.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[12px] bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary text-[13px] font-semibold cursor-pointer"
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
      </div>
    </>
  );
}
