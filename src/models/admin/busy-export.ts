import type { ReconciliationStatus } from "./reconciliation";

export type BusyEntryCategory =
  | "vendor_payment"
  | "digital_settlement"
  | "ep_expense"
  | "cash_deposit"
  | "petty_cash"
  | "wd_transfer"
  | "other_approved";

export interface BusyLedgerMapping {
  category: BusyEntryCategory;
  label: string;
  debitLedger: string;
  creditLedger: string;
  voucherPrefix: string;
  enabled: boolean;
}

export interface BusyExportRow {
  "VCH/BILL_DATE": string;
  "VCH/BILL_NO": string;
  ACC_NAME: string;
  AMOUNT_DR: number;
  AMOUNT_CR: number;
  SHORT_NARRATION: string;
  meta: {
    id: string;
    storeId: string;
    storeCode: string;
    category: BusyEntryCategory;
    reconciliationStatus: ReconciliationStatus;
    voucherGroup: string;
  };
}

export interface BusyExportBatch {
  id: string;
  dateFrom: string;
  dateTo: string;
  selectedStores: string[];
  categories: BusyEntryCategory[];
  includePending: boolean;
  totalRows: number;
  totalDebit: number;
  totalCredit: number;
  format: "csv" | "xlsx";
  exportStatus: "exported" | "draft";
  exportedBy: string;
  createdAt: string;
}
