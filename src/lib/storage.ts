export const STORAGE_KEYS = {
  dailyRecords: "blj_crm_v1_daily_records",
  transactions: "blj_crm_v1_transactions",
  staff: "blj_crm_v1_staff",
  manualBills: "blj_crm_v1_manual_bills",
  activities: "blj_crm_v1_activities",
  ui: "blj_crm_v1_ui",
} as const;

export function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readStorage<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private browsing errors
  }
}

export function clearAllCrmStorage(): void {
  if (!isBrowser()) return;
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage removal errors
  }
}
