"use client";

import { create } from "zustand";
import type {
  AuditLogEntry,
  BankStatementLine,
  BankStatementUpload,
  BusyEntryCategory,
  BusyExportBatch,
  BusyLedgerMapping,
  CashCalculationConfig,
  DailyCashRecord,
  ReconciliationMatch,
  ReconciliationType,
} from "@/models/admin";
import {
  adminRepository,
  createInitialAdminSnapshot,
  type AdminSnapshot,
} from "@/data/repositories/admin/admin-repository";
import { runAutoMatchingEngine } from "@/lib/calculations/reconciliation-engine";

export const DEFAULT_DATE_FROM = "2026-12-21";
export const DEFAULT_DATE_TO = "2026-12-28";
export const ADMIN_REFERENCE_DATE = "2026-12-28";

interface AdminStoreState extends AdminSnapshot {
  dateFrom: string;
  dateTo: string;
  referenceDate: string;
  hydrated: boolean;
  hydrateFromStorage: () => void;
  setPeriodRange: (dateFrom: string, dateTo: string) => void;
  resetPeriodRange: () => void;
  updateCashConfig: (
    partial: Partial<CashCalculationConfig>,
    reason?: string
  ) => void;
  updateDailyCashRecord: (
    recordId: string,
    partial: Partial<
      Pick<
        DailyCashRecord,
        | "openingCash"
        | "cashInflows"
        | "cashDeposits"
        | "pettyExpenses"
        | "wdOutflows"
        | "wdInflows"
        | "reportedClosingCash"
        | "notes"
      >
    >,
    reason?: string
  ) => void;
  importBankStatement: (args: {
    upload: BankStatementUpload;
    lines: BankStatementLine[];
  }) => void;
  runAutoReconciliation: (type: ReconciliationType) => number;
  confirmMatch: (matchId: string, reason?: string) => void;
  rejectMatch: (matchId: string, reason: string) => void;
  undoMatch: (matchId: string, reason: string) => void;
  createManualMatch: (args: {
    reconciliationType: ReconciliationType;
    storeId: string;
    allocations: Array<{
      reportedRecordId: string;
      bankStatementLineId: string;
      allocatedAmount: number;
      variance: number;
    }>;
    reason: string;
  }) => void;
  attachDepositEvidence: (
    claimId: string,
    payload: { depositReference: string; slipFileName?: string }
  ) => void;
  updateLedgerMapping: (
    category: BusyEntryCategory,
    partial: Partial<BusyLedgerMapping>
  ) => void;
  recordBusyExportBatch: (batch: BusyExportBatch) => void;
  updateExceptionStatus: (
    exceptionId: string,
    status: "open" | "reviewed" | "resolved",
    reason?: string
  ) => void;
  resetAdminData: () => void;
}

function extractSnapshot(s: AdminStoreState): AdminSnapshot {
  return {
    stores: s.stores,
    bankAccounts: s.bankAccounts,
    paymentMachines: s.paymentMachines,
    dailyRecords: s.dailyRecords,
    digitalCollections: s.digitalCollections,
    cashDepositClaims: s.cashDepositClaims,
    bankUploads: s.bankUploads,
    bankLines: s.bankLines,
    matches: s.matches,
    ledgerMappings: s.ledgerMappings,
    exportBatches: s.exportBatches,
    auditLogs: s.auditLogs,
    cashConfig: s.cashConfig,
    leakageThresholds: s.leakageThresholds,
    exceptionStatusOverrides: s.exceptionStatusOverrides,
  };
}

function persistAndBuildAudit(
  state: AdminStoreState,
  entry?: Omit<AuditLogEntry, "id" | "timestamp">
): AuditLogEntry[] {
  if (!entry) return state.auditLogs;
  const nextEntry: AuditLogEntry = {
    ...entry,
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  return [nextEntry, ...state.auditLogs].slice(0, 100);
}

const INITIAL_DEFAULTS = createInitialAdminSnapshot();

export const useAdminStore = create<AdminStoreState>((set, get) => ({
  ...INITIAL_DEFAULTS,
  dateFrom: DEFAULT_DATE_FROM,
  dateTo: DEFAULT_DATE_TO,
  referenceDate: ADMIN_REFERENCE_DATE,
  hydrated: false,

  hydrateFromStorage: () => {
    const snap = adminRepository.loadSnapshot();
    set({ ...snap, hydrated: true });
  },

  setPeriodRange: (dateFrom, dateTo) => set({ dateFrom, dateTo }),

  resetPeriodRange: () =>
    set({ dateFrom: DEFAULT_DATE_FROM, dateTo: DEFAULT_DATE_TO }),

  updateCashConfig: (partial, reason = "Updated cash calculation policy") =>
    set((state) => {
      const nextConfig = { ...state.cashConfig, ...partial };
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Updated Cash Calculation Policy",
        entityType: "config",
        entityId: "cashConfig",
        oldValue: `WD=${state.cashConfig.wdMode}`,
        newValue: `WD=${nextConfig.wdMode}`,
        reason,
      });
      const nextState = { ...state, cashConfig: nextConfig, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { cashConfig: nextConfig, auditLogs };
    }),

  updateDailyCashRecord: (
    recordId,
    partial,
    reason = "Adjusted store daily cash register entry"
  ) =>
    set((state) => {
      const prev = state.dailyRecords.find((r) => r.id === recordId);
      if (!prev) return state;
      const dailyRecords = state.dailyRecords.map((r) =>
        r.id === recordId ? { ...r, ...partial } : r
      );
      const updated = dailyRecords.find((r) => r.id === recordId)!;
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Modified Daily Cash Record",
        entityType: "config",
        entityId: recordId,
        oldValue: `Close ₹${prev.reportedClosingCash.toLocaleString("en-IN")} / Petty ₹${prev.pettyExpenses.toLocaleString("en-IN")}`,
        newValue: `Close ₹${updated.reportedClosingCash.toLocaleString("en-IN")} / Petty ₹${updated.pettyExpenses.toLocaleString("en-IN")}`,
        reason,
      });
      const nextState = { ...state, dailyRecords, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { dailyRecords, auditLogs };
    }),

  importBankStatement: ({ upload, lines }) =>
    set((state) => {
      const bankUploads = [upload, ...state.bankUploads];
      const bankLines = [...lines, ...state.bankLines];
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Imported Bank Statement",
        entityType: "bank_statement",
        entityId: upload.id,
        oldValue: "Not uploaded",
        newValue: `${upload.fileName} (${lines.length} lines, ${upload.duplicateCount} duplicates skipped)`,
        reason: "Uploaded via Admin Reconciliation Engine",
      });
      const nextState = { ...state, bankUploads, bankLines, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { bankUploads, bankLines, auditLogs };
    }),

  runAutoReconciliation: (type) => {
    const s = get();
    const generated = runAutoMatchingEngine({
      reconciliationType: type,
      collections: s.digitalCollections,
      claims: s.cashDepositClaims,
      machines: s.paymentMachines,
      bankAccounts: s.bankAccounts,
      bankLines: s.bankLines,
      existingMatches: s.matches,
      settlementWindowDays: s.leakageThresholds.settlementWindowDays + 1,
    });
    if (generated.length === 0) return 0;

    set((state) => {
      const matches = [...state.matches, ...generated];
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Auto-Matcher",
        action: `Ran ${type === "digital" ? "Digital" : "Cash Deposit"} Auto-Matching`,
        entityType: "reconciliation_match",
        entityId: generated[0].batchId,
        oldValue: `${state.matches.length} matches`,
        newValue: `+${generated.length} candidate matches`,
        reason: "Scheduled/manual engine execution across date window",
      });
      const nextState = { ...state, matches, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { matches, auditLogs };
    });

    return generated.length;
  },

  confirmMatch: (matchId, reason = "Verified against bank statement credit") =>
    set((state) => {
      const target = state.matches.find((m) => m.id === matchId);
      if (!target) return state;
      const matches = state.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              matchStatus: "confirmed" as const,
              reviewedBy: "Ramesh Kumar (Admin)",
              reviewedAt: new Date().toISOString(),
              reason,
            }
          : m
      );
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Confirmed Reconciliation Match",
        entityType: "reconciliation_match",
        entityId: matchId,
        oldValue: target.matchStatus,
        newValue: "confirmed",
        reason,
      });
      const nextState = { ...state, matches, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { matches, auditLogs };
    }),

  rejectMatch: (matchId, reason) =>
    set((state) => {
      const target = state.matches.find((m) => m.id === matchId);
      if (!target) return state;
      const matches = state.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              matchStatus: "rejected" as const,
              reviewedBy: "Ramesh Kumar (Admin)",
              reviewedAt: new Date().toISOString(),
              reason,
            }
          : m
      );
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Rejected Probable Match",
        entityType: "reconciliation_match",
        entityId: matchId,
        oldValue: target.matchStatus,
        newValue: "rejected",
        reason,
      });
      const nextState = { ...state, matches, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { matches, auditLogs };
    }),

  undoMatch: (matchId, reason) =>
    set((state) => {
      const target = state.matches.find((m) => m.id === matchId);
      if (!target) return state;
      const matches = state.matches.filter((m) => m.id !== matchId);
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Undid Reconciliation Match",
        entityType: "reconciliation_match",
        entityId: matchId,
        oldValue: `${target.matchStatus} (₹${target.matchedAmount})`,
        newValue: "Unmatched",
        reason,
      });
      const nextState = { ...state, matches, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { matches, auditLogs };
    }),

  createManualMatch: ({
    reconciliationType,
    storeId,
    allocations,
    reason,
  }) =>
    set((state) => {
      const batchId = `manual_${Date.now()}`;
      const now = new Date().toISOString();
      const created: ReconciliationMatch[] = allocations.map((a, idx) => ({
        id: `m_man_${Date.now()}_${idx}`,
        reconciliationType,
        batchId,
        storeId,
        reportedRecordId: a.reportedRecordId,
        bankStatementLineId: a.bankStatementLineId,
        matchedAmount: a.allocatedAmount,
        matchMethod: "manual",
        matchStatus: "confirmed",
        confidenceScore: 100,
        variance: a.variance,
        reason,
        reviewedBy: "Ramesh Kumar (Admin)",
        reviewedAt: now,
      }));
      const matches = [...state.matches, ...created];
      const totalAllocated = created.reduce((s, c) => s + c.matchedAmount, 0);
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Created Manual Allocation Match",
        entityType: "reconciliation_match",
        entityId: batchId,
        oldValue: "Unmatched",
        newValue: `${created.length} link(s), ₹${totalAllocated.toLocaleString("en-IN")}`,
        reason,
      });
      const nextState = { ...state, matches, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { matches, auditLogs };
    }),

  attachDepositEvidence: (claimId, { depositReference, slipFileName }) =>
    set((state) => {
      const prev = state.cashDepositClaims.find((c) => c.id === claimId);
      if (!prev) return state;
      const cashDepositClaims = state.cashDepositClaims.map((c) =>
        c.id === claimId
          ? {
              ...c,
              depositReference: depositReference.trim() || c.depositReference,
              depositSlip: slipFileName
                ? {
                    fileName: slipFileName,
                    uploadedAt: new Date().toISOString(),
                  }
                : c.depositSlip,
            }
          : c
      );
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Updated Cash Deposit Evidence",
        entityType: "cash_deposit",
        entityId: claimId,
        oldValue: prev.depositReference || "Missing UTR",
        newValue: depositReference || slipFileName || "Updated slip",
        reason: "Evidence uploaded in Cash Deposit Reconciliation",
      });
      const nextState = { ...state, cashDepositClaims, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { cashDepositClaims, auditLogs };
    }),

  updateLedgerMapping: (category, partial) =>
    set((state) => {
      const ledgerMappings = state.ledgerMappings.map((m) =>
        m.category === category ? { ...m, ...partial } : m
      );
      const nextState = { ...state, ledgerMappings };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { ledgerMappings };
    }),

  recordBusyExportBatch: (batch) =>
    set((state) => {
      const exportBatches = [batch, ...state.exportBatches];
      const auditLogs = persistAndBuildAudit(state, {
        actor: batch.exportedBy,
        action: `Exported Busy Format (${batch.format.toUpperCase()})`,
        entityType: "busy_export",
        entityId: batch.id,
        oldValue: "Preview",
        newValue: `${batch.totalRows} rows, Dr/Cr ₹${batch.totalDebit.toLocaleString("en-IN")}`,
        reason: `${batch.dateFrom} to ${batch.dateTo}`,
      });
      const nextState = { ...state, exportBatches, auditLogs };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { exportBatches, auditLogs };
    }),

  updateExceptionStatus: (
    exceptionId,
    status,
    reason = "Reviewed by Admin Control Desk"
  ) =>
    set((state) => {
      const prevStatus =
        state.exceptionStatusOverrides[exceptionId] ?? "open";
      const exceptionStatusOverrides = {
        ...state.exceptionStatusOverrides,
        [exceptionId]: status,
      };
      const auditLogs = persistAndBuildAudit(state, {
        actor: "Ramesh Kumar (Admin)",
        action: "Updated Exception Review Status",
        entityType: "config",
        entityId: exceptionId,
        oldValue: prevStatus,
        newValue: status,
        reason,
      });
      const nextState = {
        ...state,
        exceptionStatusOverrides,
        auditLogs,
      };
      adminRepository.saveSnapshot(extractSnapshot(nextState));
      return { exceptionStatusOverrides, auditLogs };
    }),

  resetAdminData: () => {
    const fresh = adminRepository.resetSnapshot();
    set({
      ...fresh,
      dateFrom: DEFAULT_DATE_FROM,
      dateTo: DEFAULT_DATE_TO,
    });
  },
}));
