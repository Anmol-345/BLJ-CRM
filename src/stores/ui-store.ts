"use client";

import { create } from "zustand";
import type { AnalyticsRange } from "@/data/mock/dashboard-data";

export type ThemeMode = "light" | "dark";

interface UiState {
  themeMode: ThemeMode;
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  globalSearch: string;
  analyticsRange: AnalyticsRange;
  selectedDate: string;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleSidebar: () => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setGlobalSearch: (q: string) => void;
  setAnalyticsRange: (range: AnalyticsRange) => void;
  setSelectedDate: (date: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  themeMode: "light",
  sidebarCollapsed: false,
  mobileDrawerOpen: false,
  globalSearch: "",
  analyticsRange: "30d",
  selectedDate: "2026-12-27",
  toggleTheme: () =>
    set((state) => ({
      themeMode: state.themeMode === "light" ? "dark" : "light",
    })),
  setThemeMode: (themeMode) => set({ themeMode }),
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setMobileDrawerOpen: (mobileDrawerOpen) => set({ mobileDrawerOpen }),
  setGlobalSearch: (globalSearch) => set({ globalSearch }),
  setAnalyticsRange: (analyticsRange) => set({ analyticsRange }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
}));
