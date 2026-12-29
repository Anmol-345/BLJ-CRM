"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Landmark, Pencil, QrCode, Sliders, X } from "lucide-react";
import { ModalDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { formatINR } from "@/lib/currency";
import { calculateExpectedClosingCash } from "@/lib/calculations/admin-cash";
import { useAdminStore } from "@/stores/admin-store";
import type { DailyCashRecord, StorePeriodSummary, WdAccountingMode } from "@/models/admin";
import { StoreCashStatusBadge } from "@/components/admin/shared/reconciliation-status-badge";

interface StoreDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  summary: StorePeriodSummary | null;
  dateFrom: string;
  dateTo: string;
}

export function StoreDetailDrawer({
  open,
  onClose,
  summary,
  dateFrom,
  dateTo,
}: StoreDetailDrawerProps) {
  const dailyRecords = useAdminStore((s) => s.dailyRecords);
  const cashConfig = useAdminStore((s) => s.cashConfig);
  const updateCashConfig = useAdminStore((s) => s.updateCashConfig);
  const updateDailyCashRecord = useAdminStore((s) => s.updateDailyCashRecord);
  const bankAccounts = useAdminStore((s) => s.bankAccounts);
  const machines = useAdminStore((s) => s.paymentMachines);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{
    openingCash: string;
    cashInflows: string;
    cashDeposits: string;
    pettyExpenses: string;
    wdOutflows: string;
    wdInflows: string;
    reportedClosingCash: string;
  } | null>(null);
  const [editError, setEditError] = useState("");

  useEffect(() => {
    setEditingId(null);
    setDraft(null);
    setEditError("");
  }, [open, summary?.store.id]);

  const startEdit = (rec: DailyCashRecord) => {
    setEditingId(rec.id);
    setEditError("");
    setDraft({
      openingCash: String(rec.openingCash),
      cashInflows: String(rec.cashInflows),
      cashDeposits: String(rec.cashDeposits),
      pettyExpenses: String(rec.pettyExpenses),
      wdOutflows: String(rec.wdOutflows),
      wdInflows: String(rec.wdInflows),
      reportedClosingCash: String(rec.reportedClosingCash),
    });
  };

  const saveEdit = (recId: string) => {
    if (!draft) return;
    const nums = {
      openingCash: Number(draft.openingCash),
      cashInflows: Number(draft.cashInflows),
      cashDeposits: Number(draft.cashDeposits),
      pettyExpenses: Number(draft.pettyExpenses),
      wdOutflows: Number(draft.wdOutflows),
      wdInflows: Number(draft.wdInflows),
      reportedClosingCash: Number(draft.reportedClosingCash),
    };
    if (Object.values(nums).some((v) => !Number.isFinite(v) || v < 0)) {
      setEditError("All cash amounts must be valid numbers >= 0.");
      return;
    }
    updateDailyCashRecord(recId, nums, "Edited daily cash register in Store Drawer");
    setEditingId(null);
    setDraft(null);
    setEditError("");
  };

  const storeRecords = useMemo(() => {
    if (!summary) return [];
    return dailyRecords
      .filter(
        (r) =>
          r.storeId === summary.store.id &&
          r.businessDate >= dateFrom &&
          r.businessDate <= dateTo
      )
      .sort((a, b) => b.businessDate.localeCompare(a.businessDate));
  }, [summary, dailyRecords, dateFrom, dateTo]);

  if (!summary) return null;

  const storeMachines = machines.filter((m) => m.storeId === summary.store.id);
  const storeAccounts = bankAccounts.filter(
    (a) => a.storeId === summary.store.id
  );

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`${summary.store.code} — ${summary.store.name}`}
      maxWidthClass="max-w-4xl"
    >
      <div className="flex flex-col gap-4">
        {/* Top info + quick reconciliation navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[8px] bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border p-3.5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] font-semibold">
                {summary.store.location} ({summary.store.region})
              </span>
              <StoreCashStatusBadge status={summary.status} />
            </div>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Machines: {storeMachines.map((m) => m.displayName).join(", ")} · Bank Accounts:{" "}
              {storeAccounts.map((a) => a.displayName).join(", ")}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Link
              href={`/admin/digital-payment-reco?store=${summary.store.id}`}
              onClick={onClose}
            >
              <Button size="sm" variant="outline">
                <QrCode className="w-3.5 h-3.5" />
                Digital Reco
                <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
            <Link
              href={`/admin/cash-deposit-reco?store=${summary.store.id}`}
              onClick={onClose}
            >
              <Button size="sm" variant="outline">
                <Landmark className="w-3.5 h-3.5" />
                Cash Dep Reco
                <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Formula Breakdown + Configurable WD treatment */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-[12px] border border-light-border dark:border-dark-border p-3">
            <p className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Cash Inflows (Physical)
            </p>
            <p className="text-[16px] font-semibold tabular-nums mt-0.5">
              {formatINR(summary.cashInflows)}
            </p>
          </div>
          <div className="rounded-[8px] border border-light-border dark:border-dark-border p-3">
            <p className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Petty Expenses (Separate)
            </p>
            <p className="text-[16px] font-semibold tabular-nums mt-0.5">
              {formatINR(summary.pettyExpenses)}
            </p>
          </div>
          <div className="rounded-[8px] border border-light-border dark:border-dark-border p-3">
            <p className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              WD Out / In (Internal)
            </p>
            <p className="text-[16px] font-semibold tabular-nums mt-0.5">
              {formatINR(summary.wdOutflows)} / {formatINR(summary.wdInflows)}
            </p>
          </div>
          <div className="rounded-[8px] border border-light-border dark:border-dark-border p-3">
            <p className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Expected vs Reported Close
            </p>
            <p
              className={`text-[16px] font-semibold tabular-nums mt-0.5 ${
                summary.cashDifference < 0
                  ? "text-danger-ink"
                  : summary.cashDifference > 0
                  ? "text-warning-ink"
                  : "text-success-ink"
              }`}
            >
              {summary.cashDifference === 0
                ? "Matched"
                : `${summary.cashDifference > 0 ? "+" : ""}${formatINR(
                    summary.cashDifference
                  )}`}
            </p>
          </div>
        </div>

        {/* Configurable WD Policy Control */}
        <div className="rounded-[8px] bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[12px]">
            <Sliders className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
            <span>
              <strong>WD Cash Policy:</strong> Keep WD traceable separately until client confirms final rule.
            </span>
          </div>
          <Select
            value={cashConfig.wdMode}
            onChange={(e) =>
              updateCashConfig({
                wdMode: e.target.value as WdAccountingMode,
              })
            }
            className="h-8 text-[12px]"
          >
            <option value="deduct_outflow_add_inflow">
              Deduct WD Outflow / Add WD Inflow
            </option>
            <option value="exclude_wd_from_cash">
              Exclude WD from Physical Cash Formula
            </option>
          </Select>
        </div>

        {/* Day-by-Day Table */}
        <div className="border border-light-border dark:border-dark-border rounded-[12px] overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="sticky top-0 bg-light-surface dark:bg-dark-surface-container border-b border-light-border dark:border-dark-border">
              <tr>
                <th className="py-2 px-3 font-semibold">Date</th>
                <th className="py-2 px-3 font-semibold text-right">Opening</th>
                <th className="py-2 px-3 font-semibold text-right">Cash In</th>
                <th className="py-2 px-3 font-semibold text-right">Cash Dep</th>
                <th className="py-2 px-3 font-semibold text-right">Petty</th>
                <th className="py-2 px-3 font-semibold text-right">WD Net</th>
                <th className="py-2 px-3 font-semibold text-right">Expected Close</th>
                <th className="py-2 px-3 font-semibold text-right">Reported Close</th>
                <th className="py-2 px-3 font-semibold text-right">Diff</th>
                <th className="py-2 px-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-dark-border">
              {storeRecords.map((rec) => {
                const isEditing = editingId === rec.id && draft !== null;
                const expected = calculateExpectedClosingCash(
                  isEditing
                    ? {
                        ...rec,
                        openingCash: Number(draft.openingCash) || 0,
                        cashInflows: Number(draft.cashInflows) || 0,
                        cashDeposits: Number(draft.cashDeposits) || 0,
                        pettyExpenses: Number(draft.pettyExpenses) || 0,
                        wdOutflows: Number(draft.wdOutflows) || 0,
                        wdInflows: Number(draft.wdInflows) || 0,
                      }
                    : rec,
                  cashConfig
                );
                const liveReported = isEditing
                  ? Number(draft.reportedClosingCash) || 0
                  : rec.reportedClosingCash;
                const diff = liveReported - expected;
                return (
                  <tr key={rec.id}>
                    <td className="py-2 px-3 tabular-nums whitespace-nowrap font-medium">
                      {rec.businessDate}
                      {rec.notes ? (
                        <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-[160px] truncate">
                          {rec.notes}
                        </p>
                      ) : null}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums whitespace-nowrap">
                      {isEditing ? (
                        <Input
                          type="number"
                          min="0"
                          aria-label="Edit opening cash"
                          value={draft.openingCash}
                          onChange={(e) =>
                            setDraft({ ...draft, openingCash: e.target.value })
                          }
                          className="w-24 h-7 px-2 text-right text-[12px]"
                        />
                      ) : (
                        formatINR(rec.openingCash)
                      )}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums whitespace-nowrap">
                      {isEditing ? (
                        <Input
                          type="number"
                          min="0"
                          aria-label="Edit cash inflows"
                          value={draft.cashInflows}
                          onChange={(e) =>
                            setDraft({ ...draft, cashInflows: e.target.value })
                          }
                          className="w-24 h-7 px-2 text-right text-[12px]"
                        />
                      ) : (
                        formatINR(rec.cashInflows)
                      )}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums whitespace-nowrap">
                      {isEditing ? (
                        <Input
                          type="number"
                          min="0"
                          aria-label="Edit cash deposits"
                          value={draft.cashDeposits}
                          onChange={(e) =>
                            setDraft({ ...draft, cashDeposits: e.target.value })
                          }
                          className="w-24 h-7 px-2 text-right text-[12px]"
                        />
                      ) : (
                        formatINR(rec.cashDeposits)
                      )}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums whitespace-nowrap">
                      {isEditing ? (
                        <Input
                          type="number"
                          min="0"
                          aria-label="Edit petty expenses"
                          value={draft.pettyExpenses}
                          onChange={(e) =>
                            setDraft({ ...draft, pettyExpenses: e.target.value })
                          }
                          className="w-20 h-7 px-2 text-right text-[12px]"
                        />
                      ) : (
                        formatINR(rec.pettyExpenses)
                      )}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums whitespace-nowrap">
                      {isEditing ? (
                        <div className="flex items-center justify-end gap-1">
                          <Input
                            type="number"
                            min="0"
                            aria-label="Edit WD outflow"
                            value={draft.wdOutflows}
                            onChange={(e) =>
                              setDraft({ ...draft, wdOutflows: e.target.value })
                            }
                            className="w-20 h-7 px-2 text-right text-[12px]"
                            title="WD Outflow"
                          />
                        </div>
                      ) : (
                        formatINR(rec.wdInflows - rec.wdOutflows)
                      )}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums whitespace-nowrap">
                      {formatINR(expected)}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums font-semibold whitespace-nowrap">
                      {isEditing ? (
                        <Input
                          type="number"
                          min="0"
                          aria-label="Edit reported closing cash"
                          value={draft.reportedClosingCash}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              reportedClosingCash: e.target.value,
                            })
                          }
                          className="w-24 h-7 px-2 text-right text-[12px]"
                        />
                      ) : (
                        formatINR(rec.reportedClosingCash)
                      )}
                    </td>
                    <td
                      className={`py-2 px-3 text-right tabular-nums font-semibold whitespace-nowrap ${
                        diff < 0
                          ? "text-danger-ink"
                          : diff > 0
                          ? "text-warning-ink"
                          : "text-success-ink"
                      }`}
                    >
                      {diff === 0 ? "₹0" : `${diff > 0 ? "+" : ""}${formatINR(diff)}`}
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="sm"
                            className="h-7 px-2 text-[11px]"
                            aria-label="Save cash record"
                            onClick={() => saveEdit(rec.id)}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-[11px]"
                            aria-label="Cancel cash edit"
                            onClick={() => {
                              setEditingId(null);
                              setDraft(null);
                              setEditError("");
                            }}
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-[11px]"
                          aria-label={`Edit ${rec.businessDate}`}
                          onClick={() => startEdit(rec)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {editError ? (
          <p className="text-[12px] font-medium text-danger-ink">{editError}</p>
        ) : null}
      </div>
    </ModalDialog>
  );
}
