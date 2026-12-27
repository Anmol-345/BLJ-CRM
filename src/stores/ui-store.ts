"use client";

import { create } from "zustand";
import type { AnalyticsRange } from "@/data/mock/dashboard-data";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";

export type ThemeMode = "light" | "dark";

interface PersistedUiPrefs {
  themeMode: ThemeMode;
  sidebarCollapsed: boolean;
  analyticsRange: AnalyticsRange;
  selectedDate: string;
}

interface UiState {
  themeMode: ThemeMode;
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  globalSearch: string;
  analyticsRange: AnalyticsRange;
  selectedDate: string;
  hydrated: boolean;
  hydrateFromStorage: () => void;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleSidebar: () => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setGlobalSearch: (q: string) => void;
  setAnalyticsRange: (range: AnalyticsRange) => void;
  setSelectedDate: (date: string) => void;
  resetUiPrefs: () => void;
}

const DEFAULT_UI_PREFS: PersistedUiPrefs = {
  themeMode: "light",
  sidebarCollapsed: false,
  analyticsRange: "30d",
  selectedDate: "2026-12-27",
};

function persistUi(state: PersistedUiPrefs) {
  writeStorage<PersistedUiPrefs>(STORAGE_KEYS.ui, {
    themeMode: state.themeMode,
    sidebarCollapsed: state.sidebarCollapsed,
    analyticsRange: state.analyticsRange,
    selectedDate: state.selectedDate,
  });
}

export const useUiStore = create<UiState>((set, get) => ({
  ...DEFAULT_UI_PREFS,
  mobileDrawerOpen: false,
  globalSearch: "",
  hydrated: false,

  hydrateFromStorage: () => {
    const saved = readStorage<Partial<PersistedUiPrefs>>(STORAGE_KEYS.ui);
    if (!saved) {
      set({ hydrated: true });
      return;
    }
    set({
      themeMode: saved.themeMode === "dark" ? "dark" : "light",
      sidebarCollapsed: Boolean(saved.sidebarCollapsed),
      analyticsRange:
        saved.analyticsRange === "7d" ||
        saved.analyticsRange === "30d" ||
        saved.analyticsRange === "90d"
          ? saved.analyticsRange
          : DEFAULT_UI_PREFS.analyticsRange,
      selectedDate:
        typeof saved.selectedDate === "string" && saved.selectedDate.length > 0
          ? saved.selectedDate
          : DEFAULT_UI_PREFS.selectedDate,
      hydrated: true,
    });
  },

  toggleTheme: () =>
    set((state) => {
      const nextMode: ThemeMode =
        state.themeMode === "light" ? "dark" : "light";
      persistUi({ ...state, themeMode: nextMode });
      return { themeMode: nextMode };
    }),

  setThemeMode: (themeMode) => {
    persistUi({ ...get(), themeMode });
    set({ themeMode });
  },

  toggleSidebar: () =>
    set((state) => {
      const next = !state.sidebarCollapsed;
      persistUi({ ...state, sidebarCollapsed: next });
      return { sidebarCollapsed: next };
    }),

  setMobileDrawerOpen: (mobileDrawerOpen) => set({ mobileDrawerOpen }),

  setGlobalSearch: (globalSearch) => set({ globalSearch }),

  setAnalyticsRange: (analyticsRange) => {
    persistUi({ ...get(), analyticsRange });
    set({ analyticsRange });
  },

  setSelectedDate: (selectedDate) => {
    persistUi({ ...get(), selectedDate });
    set({ selectedDate });
  },

  resetUiPrefs: () => {
    persistUi(DEFAULT_UI_PREFS);
    set({ ...DEFAULT_UI_PREFS });
  },
}));
