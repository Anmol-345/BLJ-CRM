"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Link2, RotateCcw, X } from "lucide-react";
import { ModalDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatINR } from "@/lib/currency";
import { useAdminStore } from "@/stores/admin-store";
import type { ReconciliationType } from "@/models/admin";
import { ConfirmationDialog } from "@/components/admin/shared/confirmation-dialog";

interface ReconciliationReviewDrawerProps {
  open: boolean;
  onClose: () => void;
  reconciliationType: ReconciliationType;
  storeId: string;
  date: string;
  recordIds: string[];
}

export function ReconciliationReviewDrawer({
  open,
  onClose,
  reconciliationType,
  storeId,
  date,
  recordIds,
}: ReconciliationReviewDrawerProps) {
  const stores = useAdminStore((s) => s.stores);
  const machines = useAdminStore((s) => s.paymentMachines);
  const bankAccounts = useAdminStore((s) => s.bankAccounts);
  const digitalCollections = useAdminStore((s) => s.digitalCollections);
  const cashClaims = useAdminStore((s) => s.cashDepositClaims);
  const bankLines = useAdminStore((s) => s.bankLines);
  const matches = useAdminStore((s) => s.matches);
  const confirmMatch = useAdminStore((s) => s.confirmMatch);
  const rejectMatch = useAdminStore((s) => s.rejectMatch);
  const undoMatch = useAdminStore((s) => s.undoMatch);
  const createManualMatch = useAdminStore((s) => s.createManualMatch);

  const [selectedRecordIds, setSelectedRecordIds] = useState<string[]>([]);
  const [selectedLineIds, setSelectedLineIds] = useState<string[]>([]);
  const [manualReason, setManualReason] = useState(
    "Manual allocation verified with bank credit entry"
  );
  const [confirmUndoId, setConfirmUndoId] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedRecordIds([]);
    setSelectedLineIds([]);
  }, [open, storeId, date, reconciliationType]);

  const store = stores.find((s) => s.id === storeId);
  const machineMap = useMemo(
    () => new Map(machines.map((m) => [m.id, m])),
    [machines]
  );
  const accountMap = useMemo(
    () => new Map(bankAccounts.map((a) => [a.id, a])),
    [bankAccounts]
  );
  const lineMap = useMemo(
    () => new Map(bankLines.map((l) => [l.id, l])),
    [bankLines]
  );

  const sourceRecords = useMemo(() => {
    if (reconciliationType === "digital") {
      return digitalCollections
        .filter((c) => recordIds.includes(c.id))
        .map((c) => ({
          id: c.id,
          label: machineMap.get(c.paymentMachineId)?.displayName ?? c.paymentMachineId,
          reference: c.settlementReference,
          amount: c.reportedAmount,
          date: c.collectionDate,
        }));
    }
    return cashClaims
      .filter((c) => recordIds.includes(c.id))
      .map((c) => ({
        id: c.id,
        label: accountMap.get(c.bankAccountId)?.displayName ?? c.bankAccountId,
        reference: c.depositReference || "No UTR",
        amount: c.claimedAmount,
        date: c.depositDate,
      }));
  }, [
    reconciliationType,
    recordIds,
    digitalCollections,
    cashClaims,
    machineMap,
    accountMap,
  ]);

  const rowMatches = useMemo(
    () =>
      matches.filter(
        (m) =>
          m.reconciliationType === reconciliationType &&
          recordIds.includes(m.reportedRecordId) &&
          m.matchStatus !== "rejected"
      ),
    [matches, reconciliationType, recordIds]
  );

  const allocatedByRecord = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of rowMatches) {
      map.set(
        m.reportedRecordId,
        (map.get(m.reportedRecordId) ?? 0) + m.matchedAmount
      );
    }
    return map;
  }, [rowMatches]);

  // Available bank statement credits with unallocated capacity
  const allocatedByLine = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of matches) {
      if (m.matchStatus === "rejected") continue;
      map.set(
        m.bankStatementLineId,
        (map.get(m.bankStatementLineId) ?? 0) + m.matchedAmount
      );
    }
    return map;
  }, [matches]);

  const unallocatedLines = useMemo(
    () =>
      bankLines.filter((l) => {
        if (l.creditAmount <= 0 || l.duplicateStatus === "duplicate_skipped") {
          return false;
        }
        const remaining = l.creditAmount - (allocatedByLine.get(l.id) ?? 0);
        return remaining > 0;
      }),
    [bankLines, allocatedByLine]
  );

  const unmatchedSourceRecords = useMemo(
    () =>
      sourceRecords
        .map((r) => {
          const allocated = allocatedByRecord.get(r.id) ?? 0;
          const remaining = Math.max(0, r.amount - allocated);
          return { ...r, allocated, remaining };
        })
        .filter((r) => r.remaining > 0),
    [sourceRecords, allocatedByRecord]
  );

  const toggleSource = (id: string) => {
    setSelectedRecordIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleLine = (id: string) => {
    setSelectedLineIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedSourceTotal = unmatchedSourceRecords
    .filter((r) => selectedRecordIds.includes(r.id))
    .reduce((s, r) => s + r.remaining, 0);

  const chosenBankLines = unallocatedLines.filter((l) =>
    selectedLineIds.includes(l.id)
  );
  const chosenLinesTotalRemaining = chosenBankLines.reduce(
    (s, l) => s + (l.creditAmount - (allocatedByLine.get(l.id) ?? 0)),
    0
  );

  const handleManualAllocate = () => {
    if (chosenBankLines.length === 0 || selectedRecordIds.length === 0) return;

    const lineBudgets = chosenBankLines.map((l) => ({
      id: l.id,
      remaining: l.creditAmount - (allocatedByLine.get(l.id) ?? 0),
    }));
    const pickedRecords = unmatchedSourceRecords.filter((r) =>
      selectedRecordIds.includes(r.id)
    );

    const allocations: Array<{
      reportedRecordId: string;
      bankStatementLineId: string;
      allocatedAmount: number;
      variance: number;
    }> = [];

    for (const rec of pickedRecords) {
      let need = rec.remaining;
      for (const lb of lineBudgets) {
        if (need <= 0) break;
        if (lb.remaining <= 0) continue;
        const alloc = Math.min(need, lb.remaining);
        need -= alloc;
        lb.remaining -= alloc;
        allocations.push({
          reportedRecordId: rec.id,
          bankStatementLineId: lb.id,
          allocatedAmount: alloc,
          variance: need,
        });
      }
    }

    if (allocations.length === 0) return;
    createManualMatch({
      reconciliationType,
      storeId,
      allocations,
      reason: manualReason.trim() || "Manual allocation match",
    });
    setSelectedRecordIds([]);
    setSelectedLineIds([]);
  };

  return (
    <>
      <ModalDialog
        open={open}
        onClose={onClose}
        title={`Reconciliation Review · ${store?.code ?? storeId} (${date})`}
        maxWidthClass="max-w-3xl"
      >
        <div className="flex flex-col gap-5">
          {/* Section 1: Store Reported vs Matched Bank Credits */}
          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.4px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
              Existing Allocations & Probable Suggestions
            </h3>
            {rowMatches.length === 0 ? (
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface dark:bg-dark-surface-container rounded-[12px] p-3">
                No bank statement credits matched to this date yet. Use manual matching below or upload a bank statement.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {rowMatches.map((m) => {
                  const rec = sourceRecords.find(
                    (r) => r.id === m.reportedRecordId
                  );
                  const line = lineMap.get(m.bankStatementLineId);
                  return (
                    <div
                      key={m.id}
                      className="rounded-[8px] border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface-container p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex flex-col gap-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] font-semibold">
                            {rec?.label ?? m.reportedRecordId}
                          </span>
                          <StatusBadge
                            tone={
                              m.matchStatus === "confirmed"
                                ? "success"
                                : "warning"
                            }
                          >
                            {m.matchStatus === "confirmed"
                              ? "Confirmed"
                              : `Probable (${m.confidenceScore}%)`}
                          </StatusBadge>
                          {m.variance !== 0 && (
                            <StatusBadge tone="danger">
                              Variance {formatINR(m.variance)}
                            </StatusBadge>
                          )}
                        </div>
                        <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Reported: <span className="font-semibold tabular-nums">{formatINR(rec?.amount ?? 0)}</span>
                          {" · "}Bank Credit: <span className="font-semibold tabular-nums">{formatINR(m.matchedAmount)}</span>
                          {" · "}Ref: {line?.referenceNumber || "—"} ({line?.transactionDate || "—"})
                        </p>
                        {m.reason ? (
                          <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {m.reason}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {m.matchStatus === "probable" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() =>
                                confirmMatch(m.id, "Approved probable match")
                              }
                            >
                              <Check className="w-3.5 h-3.5" />
                              Confirm
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirmRejectId(m.id)}
                            >
                              <X className="w-3.5 h-3.5" />
                              Reject
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmUndoId(m.id)}
                          title="Undo match"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Undo
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 2: Manual / Many-to-One Matching */}
          {unmatchedSourceRecords.length > 0 && (
            <div className="border-t border-light-border dark:border-dark-border pt-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.4px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Manual & Many-to-Many Allocation
                </h3>
                <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Select 1+ store records & 1+ bank credits (supports partial & multi-credit)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Unmatched / Partially Matched Store Records */}
                <div className="rounded-[8px] border border-light-border dark:border-dark-border p-3 flex flex-col gap-2">
                  <p className="text-[12px] font-semibold">
                    Unsettled Store Balances ({unmatchedSourceRecords.length})
                  </p>
                  {unmatchedSourceRecords.map((rec) => {
                    const checked = selectedRecordIds.includes(rec.id);
                    return (
                      <label
                        key={rec.id}
                        className={`flex items-center justify-between gap-2 p-2 rounded-[6px] border cursor-pointer text-[12px] ${
                          checked
                            ? "border-light-primary dark:border-dark-primary bg-light-primary-container dark:bg-dark-primary-container"
                            : "border-light-border dark:border-dark-border"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSource(rec.id)}
                          />
                          <div className="min-w-0">
                            <p className="font-semibold truncate">{rec.label}</p>
                            <p className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {rec.reference}
                              {rec.allocated > 0
                                ? ` · ${formatINR(rec.allocated)} matched`
                                : ""}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-semibold tabular-nums">
                            {formatINR(rec.remaining)}
                          </span>
                          {rec.allocated > 0 ? (
                            <p className="text-[10px] text-warning-ink tabular-nums">
                              rem of {formatINR(rec.amount)}
                            </p>
                          ) : null}
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Unallocated Bank Statement Lines */}
                <div className="rounded-[8px] border border-light-border dark:border-dark-border p-3 flex flex-col gap-2 max-h-56 overflow-y-auto">
                  <p className="text-[12px] font-semibold">
                    Available Bank Statement Credits ({unallocatedLines.length})
                  </p>
                  {unallocatedLines.length === 0 ? (
                    <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      No unallocated bank credits. Upload a new statement to match.
                    </p>
                  ) : (
                    unallocatedLines.map((line) => {
                      const remaining =
                        line.creditAmount -
                        (allocatedByLine.get(line.id) ?? 0);
                      const picked = selectedLineIds.includes(line.id);
                      return (
                        <label
                          key={line.id}
                          className={`flex items-center justify-between gap-2 p-2 rounded-[6px] border cursor-pointer text-[12px] ${
                            picked
                              ? "border-light-primary dark:border-dark-primary bg-light-primary-container dark:bg-dark-primary-container"
                              : "border-light-border dark:border-dark-border"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={picked}
                              onChange={() => toggleLine(line.id)}
                            />
                            <div className="min-w-0">
                              <p className="font-semibold truncate">
                                {line.description}
                              </p>
                              <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {line.transactionDate} · {line.referenceNumber || "No Ref"}
                              </p>
                            </div>
                          </div>
                          <span className="font-semibold tabular-nums text-success-ink shrink-0">
                            {formatINR(remaining)}
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <Input
                  value={manualReason}
                  onChange={(e) => setManualReason(e.target.value)}
                  placeholder="Reason / remark for manual allocation..."
                  className="flex-1 h-9 text-[12px]"
                />
                <Button
                  disabled={
                    selectedRecordIds.length === 0 ||
                    chosenBankLines.length === 0
                  }
                  onClick={handleManualAllocate}
                  size="sm"
                  className="h-9"
                >
                  <Link2 className="w-4 h-4" />
                  Match ({formatINR(selectedSourceTotal)} vs{" "}
                  {formatINR(chosenLinesTotalRemaining)})
                </Button>
              </div>
            </div>
          )}
        </div>
      </ModalDialog>

      <ConfirmationDialog
        open={Boolean(confirmUndoId)}
        onClose={() => setConfirmUndoId(null)}
        title="Undo Reconciliation Match"
        description="Removing this match will return the store record(s) and bank statement credit back to unmatched status and log the change in the audit trail."
        confirmLabel="Undo Match"
        requireReason
        destructive
        onConfirm={(reason) => {
          if (confirmUndoId) undoMatch(confirmUndoId, reason);
        }}
      />

      <ConfirmationDialog
        open={Boolean(confirmRejectId)}
        onClose={() => setConfirmRejectId(null)}
        title="Reject Probable Match"
        description="Rejecting this suggested pairing removes it from reconciliation totals and flags the records for manual review."
        confirmLabel="Reject Suggestion"
        requireReason
        destructive
        onConfirm={(reason) => {
          if (confirmRejectId) rejectMatch(confirmRejectId, reason);
        }}
      />
    </>
  );
}
