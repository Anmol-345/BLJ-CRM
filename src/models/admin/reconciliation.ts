export type ReconciliationStatus =
  | "matched"
  | "probable_match"
  | "pending_settlement"
  | "partially_matched"
  | "unmatched"
  | "needs_review";

export type MatchMethod =
  | "exact"
  | "probable_utr"
  | "batched_date_window"
  | "manual";

export interface DigitalCollection {
  id: string;
  storeId: string;
  paymentMachineId: string;
  collectionDate: string; // YYYY-MM-DD
  reportedAmount: number;
  settlementReference: string;
  expectedSettlementDate: string;
  submittedBy: string;
}

export interface DepositSlipEvidence {
  fileName: string;
  previewUrl?: string;
  uploadedAt: string;
}

export interface CashDepositClaim {
  id: string;
  storeId: string;
  bankAccountId: string;
  depositDate: string; // YYYY-MM-DD
  claimedAmount: number;
  depositReference: string; // UTR / Slip No
  depositSlip?: DepositSlipEvidence;
  submittedBy: string;
  notes?: string;
}

export type StatementFileType = "csv" | "xls" | "xlsx";

export interface BankStatementUpload {
  id: string;
  bankAccountId: string;
  storeId?: string;
  fileName: string;
  fileType: StatementFileType;
  uploadDate: string; // ISO
  uploadedBy: string;
  periodStart: string;
  periodEnd: string;
  processingStatus: "validated" | "imported" | "has_warnings";
  transactionCount: number;
  duplicateCount: number;
}

export type DuplicateStatus =
  | "unique"
  | "duplicate_skipped"
  | "possible_duplicate";

export interface BankStatementLine {
  id: string;
  uploadId: string;
  bankAccountId: string;
  transactionDate: string; // YYYY-MM-DD
  valueDate: string; // YYYY-MM-DD
  description: string;
  referenceNumber: string;
  creditAmount: number;
  debitAmount: number;
  runningBalance: number;
  duplicateStatus: DuplicateStatus;
}

export type ReconciliationType = "digital" | "cash_deposit";

export interface ReconciliationMatch {
  id: string;
  reconciliationType: ReconciliationType;
  batchId: string;
  storeId: string;
  reportedRecordId: string;
  bankStatementLineId: string;
  matchedAmount: number;
  matchMethod: MatchMethod;
  matchStatus: "confirmed" | "probable" | "rejected";
  confidenceScore: number; // 0-100
  variance: number;
  reason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface StatementColumnMapping {
  transactionDate: string;
  description: string;
  credit: string;
  debit: string;
  referenceNumber: string;
  balance: string;
}

export interface ParsedStatementRow {
  rowIndex: number;
  transactionDate: string;
  description: string;
  creditAmount: number;
  debitAmount: number;
  referenceNumber: string;
  runningBalance: number;
  isValid: boolean;
  errors: string[];
  isDuplicate: boolean;
  duplicateReason?: string;
}
