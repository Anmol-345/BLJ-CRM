import type { Store } from "./store";

export type TransactionCategory =
  | "CASH_IN"
  | "CASH_DEPOSIT"
  | "PETTY_EXPENSE"
  | "WD_TRANSFER"
  | "DIGITAL_COLLECTION"
  | "VENDOR_PAYMENT"
  | "ADJUSTMENT";

export type WdAccountingMode =
  | "deduct_outflow_add_inflow"
  | "exclude_wd_from_cash";

export interface CashCalculationConfig {
  wdMode: WdAccountingMode;
  includeRevenueAsCash: boolean;
  varianceTolerance: number;
}

export interface DailyCashRecord {
  id: string;
  storeId: string;
  businessDate: string; // YYYY-MM-DD
  openingCash: number;
  revenue: number; // contextual only
  swipe: number; // contextual only (digital collections)
  cashInflows: number; // physical cash sales/inflows collected
  cashDeposits: number; // cash claimed deposited into bank
  pettyExpenses: number; // petty cash expenses (separate from WD)
  wdOutflows: number; // internal WD transfers out
  wdInflows: number; // internal WD transfers in
  reportedClosingCash: number;
  submittedBy: string;
  notes?: string;
}

export type StoreCashStatus =
  | "matched"
  | "pending"
  | "discrepancy"
  | "missing";

export interface StorePeriodSummary {
  store: Store;
  openingCash: number;
  revenue: number;
  swipe: number;
  cashInflows: number;
  cashDeposits: number;
  pettyExpenses: number;
  wdOutflows: number;
  wdInflows: number;
  pettyPlusWd: number;
  expectedClosingCash: number;
  reportedClosingCash: number;
  cashDifference: number;
  status: StoreCashStatus;
  recordCount: number;
  missingDays: number;
  latestDate: string;
}
