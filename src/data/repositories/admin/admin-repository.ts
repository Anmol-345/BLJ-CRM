import type {
  AuditLogEntry,
  BankAccount,
  BankStatementLine,
  BankStatementUpload,
  BusyExportBatch,
  BusyLedgerMapping,
  CashCalculationConfig,
  CashDepositClaim,
  DailyCashRecord,
  DigitalCollection,
  LeakageThresholdConfig,
  PaymentMachine,
  ReconciliationMatch,
  Store,
} from "@/models/admin";
import {
  ADMIN_BANK_ACCOUNTS,
  ADMIN_PAYMENT_MACHINES,
  ADMIN_STORES,
} from "@/data/mock/admin/stores";
import {
  DEFAULT_CASH_CONFIG,
  INITIAL_DAILY_CASH_RECORDS,
} from "@/data/mock/admin/daily-cash-records";
import {
  INITIAL_BANK_STATEMENT_LINES,
  INITIAL_BANK_STATEMENT_UPLOADS,
  INITIAL_CASH_DEPOSIT_CLAIMS,
  INITIAL_DIGITAL_COLLECTIONS,
  INITIAL_RECONCILIATION_MATCHES,
} from "@/data/mock/admin/reconciliation-data";
import {
  DEFAULT_LEAKAGE_THRESHOLDS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BUSY_EXPORT_BATCHES,
  INITIAL_BUSY_LEDGER_MAPPINGS,
} from "@/data/mock/admin/operations-config";
import { readStorage, writeStorage } from "@/lib/storage";

export const ADMIN_STORAGE_KEY = "blj_crm_admin_backend_v1";

export interface AdminSnapshot {
  stores: Store[];
  bankAccounts: BankAccount[];
  paymentMachines: PaymentMachine[];
  dailyRecords: DailyCashRecord[];
  digitalCollections: DigitalCollection[];
  cashDepositClaims: CashDepositClaim[];
  bankUploads: BankStatementUpload[];
  bankLines: BankStatementLine[];
  matches: ReconciliationMatch[];
  ledgerMappings: BusyLedgerMapping[];
  exportBatches: BusyExportBatch[];
  auditLogs: AuditLogEntry[];
  cashConfig: CashCalculationConfig;
  leakageThresholds: LeakageThresholdConfig;
  exceptionStatusOverrides: Record<string, "open" | "reviewed" | "resolved">;
}

export function createInitialAdminSnapshot(): AdminSnapshot {
  return {
    stores: ADMIN_STORES,
    bankAccounts: ADMIN_BANK_ACCOUNTS,
    paymentMachines: ADMIN_PAYMENT_MACHINES,
    dailyRecords: INITIAL_DAILY_CASH_RECORDS,
    digitalCollections: INITIAL_DIGITAL_COLLECTIONS,
    cashDepositClaims: INITIAL_CASH_DEPOSIT_CLAIMS,
    bankUploads: INITIAL_BANK_STATEMENT_UPLOADS,
    bankLines: INITIAL_BANK_STATEMENT_LINES,
    matches: INITIAL_RECONCILIATION_MATCHES,
    ledgerMappings: INITIAL_BUSY_LEDGER_MAPPINGS,
    exportBatches: INITIAL_BUSY_EXPORT_BATCHES,
    auditLogs: INITIAL_AUDIT_LOGS,
    cashConfig: DEFAULT_CASH_CONFIG,
    leakageThresholds: DEFAULT_LEAKAGE_THRESHOLDS,
    exceptionStatusOverrides: {},
  };
}

export class AdminBackendRepository {
  loadSnapshot(): AdminSnapshot {
    const saved = readStorage<Partial<AdminSnapshot>>(ADMIN_STORAGE_KEY);
    const defaults = createInitialAdminSnapshot();
    if (!saved) return defaults;
    return {
      ...defaults,
      ...saved,
      stores:
        Array.isArray(saved.stores) && saved.stores.length > 0
          ? saved.stores
          : defaults.stores,
      bankAccounts:
        Array.isArray(saved.bankAccounts) && saved.bankAccounts.length > 0
          ? saved.bankAccounts
          : defaults.bankAccounts,
      paymentMachines:
        Array.isArray(saved.paymentMachines) && saved.paymentMachines.length > 0
          ? saved.paymentMachines
          : defaults.paymentMachines,
      dailyRecords: Array.isArray(saved.dailyRecords)
        ? saved.dailyRecords
        : defaults.dailyRecords,
      digitalCollections: Array.isArray(saved.digitalCollections)
        ? saved.digitalCollections
        : defaults.digitalCollections,
      cashDepositClaims: Array.isArray(saved.cashDepositClaims)
        ? saved.cashDepositClaims
        : defaults.cashDepositClaims,
      bankUploads: Array.isArray(saved.bankUploads)
        ? saved.bankUploads
        : defaults.bankUploads,
      bankLines: Array.isArray(saved.bankLines)
        ? saved.bankLines
        : defaults.bankLines,
      matches: Array.isArray(saved.matches) ? saved.matches : defaults.matches,
      ledgerMappings:
        Array.isArray(saved.ledgerMappings) && saved.ledgerMappings.length > 0
          ? saved.ledgerMappings
          : defaults.ledgerMappings,
      exportBatches: Array.isArray(saved.exportBatches)
        ? saved.exportBatches
        : defaults.exportBatches,
      auditLogs: Array.isArray(saved.auditLogs)
        ? saved.auditLogs
        : defaults.auditLogs,
      cashConfig: saved.cashConfig ?? defaults.cashConfig,
      leakageThresholds: saved.leakageThresholds ?? defaults.leakageThresholds,
      exceptionStatusOverrides: saved.exceptionStatusOverrides ?? {},
    };
  }

  saveSnapshot(snapshot: AdminSnapshot): void {
    writeStorage<AdminSnapshot>(ADMIN_STORAGE_KEY, snapshot);
  }

  resetSnapshot(): AdminSnapshot {
    const fresh = createInitialAdminSnapshot();
    this.saveSnapshot(fresh);
    return fresh;
  }
}

export const adminRepository = new AdminBackendRepository();
