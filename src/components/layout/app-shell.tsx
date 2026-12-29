"use client";

import React, { useEffect } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { MobileHeader, MobileNavDrawer } from "./mobile-header";
import { BottomNavigation } from "./bottom-navigation";
import { useBusinessStore } from "@/stores/transaction-store";
import { useUiStore } from "@/stores/ui-store";
import { useAdminStore } from "@/stores/admin-store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const themeMode = useUiStore((s) => s.themeMode);
  const hydrateUi = useUiStore((s) => s.hydrateFromStorage);
  const hydrateBusiness = useBusinessStore((s) => s.hydrateFromStorage);
  const hydrateAdmin = useAdminStore((s) => s.hydrateFromStorage);

  useEffect(() => {
    hydrateUi();
    void hydrateBusiness();
    hydrateAdmin();
  }, [hydrateUi, hydrateBusiness, hydrateAdmin]);

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [themeMode]);

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col md:h-screen md:overflow-y-auto">
        <Header />
        <MobileHeader />
        <main className="flex-1 px-4 pt-4 pb-24 md:p-6 lg:p-8 flex flex-col gap-5 md:gap-6">
          {children}
        </main>
      </div>
      <BottomNavigation />
      <MobileNavDrawer />
    </div>
  );
}
