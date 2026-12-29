export type ExceptionSeverity = "warning" | "high" | "critical";

export type ExceptionLabel =
  | "Requires Investigation"
  | "Unusual Activity"
  | "Missing Verification"
  | "Cash Variance";

export type ExceptionCategory =
  | "missing_digital_settlement"
  | "short_cash_deposit"
  | "repeated_cash_shortage"
  | "unusual_wd_transfer"
  | "high_petty_cash"
  | "missing_deposit_evidence"
  | "duplicate_deposit_claim"
  | "delayed_bank_credit"
  | "missing_daily_record";

export interface LeakageException {
  id: string;
  storeId: string;
  storeCode: string;
  category: ExceptionCategory;
  label: ExceptionLabel;
  severity: ExceptionSeverity;
  title: string;
  description: string;
  amount?: number;
  date: string;
  relatedRecordId?: string;
  status: "open" | "reviewed" | "resolved";
}

export interface LeakageThresholdConfig {
  cashVarianceThreshold: number;
  highPettyCashThreshold: number;
  largeWdTransferThreshold: number;
  settlementWindowDays: number;
  repeatedShortageCount: number;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  entityType:
    | "reconciliation_match"
    | "bank_statement"
    | "cash_deposit"
    | "busy_export"
    | "config";
  entityId: string;
  oldValue: string;
  newValue: string;
  reason: string;
  timestamp: string;
}
