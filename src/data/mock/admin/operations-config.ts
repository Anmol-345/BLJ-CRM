import type {
  AuditLogEntry,
  BusyExportBatch,
  BusyLedgerMapping,
  LeakageThresholdConfig,
} from "@/models/admin";

export const DEFAULT_LEAKAGE_THRESHOLDS: LeakageThresholdConfig = {
  cashVarianceThreshold: 500,
  highPettyCashThreshold: 5000,
  largeWdTransferThreshold: 40000,
  settlementWindowDays: 1,
  repeatedShortageCount: 2,
};

export const INITIAL_BUSY_LEDGER_MAPPINGS: BusyLedgerMapping[] = [
  {
    category: "digital_settlement",
    label: "Digital Settlements",
    debitLedger: "Bank Nodal / Settlement Clearing A/c",
    creditLedger: "POS & UPI Receivable Suspense",
    voucherPrefix: "DIG",
    enabled: true,
  },
  {
    category: "cash_deposit",
    label: "Cash Deposits",
    debitLedger: "Store Bank Deposit A/c",
    creditLedger: "Cash in Hand (Store Vault)",
    voucherPrefix: "CDP",
    enabled: true,
  },
  {
    category: "petty_cash",
    label: "Petty Cash Expenses",
    debitLedger: "Store Petty Expense A/c",
    creditLedger: "Cash in Hand (Store Vault)",
    voucherPrefix: "PTY",
    enabled: true,
  },
  {
    category: "wd_transfer",
    label: "WD Transfers (Configurable)",
    debitLedger: "HO Internal WD Clearing A/c",
    creditLedger: "Cash in Hand (Store Vault)",
    voucherPrefix: "WDT",
    enabled: true,
  },
  {
    category: "vendor_payment",
    label: "Vendor Payments",
    debitLedger: "Sundry Creditors / Vendors",
    creditLedger: "Bank Current A/c",
    voucherPrefix: "VND",
    enabled: true,
  },
  {
    category: "ep_expense",
    label: "EP / Store Expenses",
    debitLedger: "Operating Expense (EP) A/c",
    creditLedger: "Cash / Bank Payable",
    voucherPrefix: "EPX",
    enabled: true,
  },
  {
    category: "other_approved",
    label: "Other Approved Entries",
    debitLedger: "Reconciliation Variance Adjustment A/c",
    creditLedger: "General Clearing Suspense",
    voucherPrefix: "ADJ",
    enabled: false,
  },
];

export const INITIAL_BUSY_EXPORT_BATCHES: BusyExportBatch[] = [
  {
    id: "busy_batch_20261224",
    dateFrom: "2026-12-21",
    dateTo: "2026-12-24",
    selectedStores: ["store_blj", "store_ldm"],
    categories: ["digital_settlement", "cash_deposit", "petty_cash"],
    includePending: false,
    totalRows: 52,
    totalDebit: 764800,
    totalCredit: 764800,
    format: "xlsx",
    exportStatus: "exported",
    exportedBy: "Ramesh Kumar (Admin)",
    createdAt: "2026-12-25T10:15:00",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud_1",
    actor: "HO Reconciliation Desk",
    action: "Matched Batched Settlement",
    entityType: "reconciliation_match",
    entityId: "bsl_dig_blj_batch_2026-12-27",
    oldValue: "Unmatched (₹18,200 + ₹14,600)",
    newValue: "Probable Batched Match (₹32,800)",
    reason: "T+1 combined Paytm + Razorpay settlement window match",
    timestamp: "2026-12-27T17:40:00",
  },
  {
    id: "aud_2",
    actor: "HO Reconciliation Desk",
    action: "Flagged Short Cash Deposit",
    entityType: "cash_deposit",
    entityId: "dep_blg_1_2026-12-26",
    oldValue: "Claimed ₹18,500",
    newValue: "Bank Credited ₹16,650 (Variance ₹1,850)",
    reason: "Needs verification with BLG branch deposit receipt",
    timestamp: "2026-12-27T14:20:00",
  },
  {
    id: "aud_3",
    actor: "Ramesh Kumar (Admin)",
    action: "Generated Busy Accounting Draft Export",
    entityType: "busy_export",
    entityId: "busy_batch_20261224",
    oldValue: "Draft",
    newValue: "52 rows exported (XLSX)",
    reason: "Approved Dec 21–24 clearing batch for BLJ & LDM",
    timestamp: "2026-12-25T10:15:00",
  },
];
