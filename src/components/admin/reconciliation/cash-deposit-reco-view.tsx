"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Download,
  FileWarning,
  Landmark,
  Play,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { StatCard } from "@/components/shared/stat-card";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/empty-state";
import { DateRangeFilter } from "@/components/admin/shared/date-range-filter";
import { StoreMultiSelect } from "@/components/admin/shared/store-multi-select";
import { ReconciliationStatusBadge } from "@/components/admin/shared/reconciliation-status-badge";
import { VarianceIndicator } from "@/components/admin/shared/variance-indicator";
import { AuditHistoryPanel } from "@/components/admin/shared/audit-history-panel";
import { BankStatementUploadDialog } from "./bank-statement-upload-dialog";
import { ReconciliationReviewDrawer } from "./reconciliation-review-drawer";
import { DepositEvidenceModal } from "./deposit-evidence-modal";
import {
  calculateVarianceAndPercent,
  computeCashDepositRecoTableRows,
  getDynamicColumnsForSelection,
} from "@/lib/calculations/reconciliation-engine";
import { formatINR } from "@/lib/currency";
import { downloadCsv } from "@/lib/utils";
import { useAdminStore } from "@/stores/admin-store";
import type { ReconciliationStatus } from "@/models/admin";

export function CashDepositRecoView() {
  const searchParams = useSearchParams();
  const storeParam = searchParams.get("store");

  const stores = useAdminStore((s) => s.stores);
  const bankAccounts = useAdminStore((s) => s.bankAccounts);
  const cashDepositClaims = useAdminStore((s) => s.cashDepositClaims);
  const matches = useAdminStore((s) => s.matches);
  const auditLogs = useAdminStore((s) => s.auditLogs);
  const dateFrom = useAdminStore((s) => s.dateFrom);
  const dateTo = useAdminStore((s) => s.dateTo);
  const referenceDate = useAdminStore((s) => s.referenceDate);
  const setPeriodRange = useAdminStore((s) => s.setPeriodRange);
  const resetPeriodRange = useAdminStore((s) => s.resetPeriodRange);
  const runAutoReconciliation = useAdminStore((s) => s.runAutoReconciliation);

  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>(
    storeParam ? [storeParam] : ["store_blj"]
  );
  const [bankFilterId, setBankFilterId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ReconciliationStatus>(
    "all"
  );
  const [search, setSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [reviewRow, setReviewRow] = useState<{
    storeId: string;
    date: string;
    claimIds: string[];
  } | null>(null);
  const [evidenceRow, setEvidenceRow] = useState<{
    storeId: string;
    date: string;
    claimIds: string[];
  } | null>(null);
  const [bannerMsg, setBannerMsg] = useState("");

  useEffect(() => {
    if (storeParam) {
      setSelectedStoreIds([storeParam]);
    }
  }, [storeParam]);

  useEffect(() => {
    setReviewRow(null);
    setEvidenceRow(null);
  }, [selectedStoreIds]);

  const rawRows = useMemo(
    () =>
      computeCashDepositRecoTableRows({
        claims: cashDepositClaims,
        matches,
        stores,
        dateFrom,
        dateTo,
        selectedStoreIds,
        bankAccountFilterId: bankFilterId === "all" ? undefined : bankFilterId,
        referenceDate,
      }),
    [
      cashDepositClaims,
      matches,
      stores,
      dateFrom,
      dateTo,
      selectedStoreIds,
      bankFilterId,
      referenceDate,
    ]
  );

  const activeStoreIdsInRows = useMemo(
    () => Array.from(new Set(rawRows.map((r) => r.storeId))),
    [rawRows]
  );

  const dynamicAccounts = useMemo(() => {
    const scope =
      selectedStoreIds.length > 0 ? selectedStoreIds : activeStoreIdsInRows;
    let cols = getDynamicColumnsForSelection(bankAccounts, scope);
    if (bankFilterId !== "all") {
      cols = cols.filter((a) => a.id === bankFilterId);
    }
    return cols;
  }, [bankAccounts, selectedStoreIds, activeStoreIdsInRows, bankFilterId]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rawRows.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.date.includes(q) ||
        row.storeCode.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q)
      );
    });
  }, [rawRows, statusFilter, search]);

  const summary = useMemo(() => {
    let totalCash = 0;
    let totalCredited = 0;
    let missingEvidence = 0;
    for (const r of filteredRows) {
      totalCash += r.totalCash;
      totalCredited += r.creditedInBank;
      missingEvidence += r.missingEvidenceCount;
    }
    const varianceMetrics = calculateVarianceAndPercent(
      totalCash,
      totalCredited
    );
    return { totalCash, totalCredited, missingEvidence, ...varianceMetrics };
  }, [filteredRows]);

  const handleRunAutoMatch = () => {
    const count = runAutoReconciliation("cash_deposit");
    setBannerMsg(
      count > 0
        ? `Auto-matcher paired ${count} cash deposit claim(s) against bank credits.`
        : "Auto-matcher finished; remaining claims await bank credits or manual matching."
    );
  };

  const handleExportCsv = () => {
    const headers = [
      "Date",
      "Store",
      ...dynamicAccounts.map((a) => a.displayName),
      "Total Cash",
      "Credited in Bank",
      "Variance",
      "Status",
    ];
    const rows: (string | number)[][] = [
      headers,
      ...filteredRows.map((r) => [
        r.date,
        r.storeCode,
        ...dynamicAccounts.map((a) => r.accountAmounts[a.id] ?? 0),
        r.totalCash,
        r.creditedInBank,
        r.variance,
        r.status,
      ]),
    ];
    downloadCsv(`BLJ_Cash_Deposit_Reco_${dateFrom}_to_${dateTo}.csv`, rows);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px] tracking-[-0.4px] md:tracking-[-0.5px]">
            Cash Dep Reco
          </h1>
          <p className="text-[13px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Verify store-claimed bank cash deposits against actual bank statement credits & deposit evidence.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <Button size="sm" className="h-9 px-3.5 text-[13px]" onClick={() => setUploadOpen(true)}>
            <Upload className="w-4 h-4" />
            Upload Bank Statement
          </Button>
          <Button size="sm" variant="secondary" className="h-9 px-3.5 text-[13px]" onClick={handleRunAutoMatch}>
            <Play className="w-3.5 h-3.5" />
            Run Auto-Matcher
          </Button>
          <Button size="sm" variant="outline" className="h-9 px-3.5 text-[13px]" onClick={handleExportCsv}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {bannerMsg ? (
        <div className="rounded-[8px] bg-light-primary-container dark:bg-dark-primary-container border border-light-border dark:border-dark-border text-light-on-primary-container dark:text-dark-on-primary-container px-4 py-2.5 text-[13px] font-medium flex items-center justify-between gap-2">
          <span>{bannerMsg}</span>
          <button
            type="button"
            onClick={() => setBannerMsg("")}
            className="text-[12px] font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Filter Bar */}
      <Card className="p-3.5 md:p-4 flex flex-col gap-3">
        <DateRangeFilter
          dateFrom={dateFrom}
          dateTo={dateTo}
          onApply={setPeriodRange}
          onReset={resetPeriodRange}
        />
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-light-border dark:border-dark-border">
          <StoreMultiSelect
            stores={stores}
            selectedStoreIds={selectedStoreIds}
            onChange={(ids) => {
              setSelectedStoreIds(ids);
              setBankFilterId("all");
            }}
          />
          <Select
            aria-label="Filter by bank account"
            value={bankFilterId}
            onChange={(e) => setBankFilterId(e.target.value)}
            className="h-9 text-[13px]"
          >
            <option value="all">All Bank Accounts</option>
            {getDynamicColumnsForSelection(
              bankAccounts,
              selectedStoreIds.length > 0
                ? selectedStoreIds
                : activeStoreIdsInRows
            ).map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.displayName}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter by reconciliation status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | ReconciliationStatus)
            }
            className="h-9 text-[13px]"
          >
            <option value="all">All Statuses</option>
            <option value="matched">Matched</option>
            <option value="partially_matched">Partially Matched</option>
            <option value="pending_settlement">Pending</option>
            <option value="needs_review">Needs Review</option>
            <option value="unmatched">Unmatched</option>
          </Select>
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search date or store..."
            wrapperClassName="w-full sm:w-52 sm:ml-auto"
            className="h-9 rounded-[6px] text-[13px]"
          />
        </div>
      </Card>

      {/* Summary KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          label="Total Cash Claimed"
          value={formatINR(summary.totalCash)}
          icon={<Landmark className="w-4 h-4 text-light-primary" />}
          iconBgClass="bg-light-primary-container dark:bg-dark-primary-container"
          caption={`${dynamicAccounts.length} configured bank account(s)`}
        />
        <StatCard
          label="Credited in Bank"
          value={formatINR(summary.totalCredited)}
          icon={<CheckCircle2 className="w-4 h-4 text-success-ink" />}
          iconBgClass="bg-success-tint"
          caption="Matched statement credits"
        />
        <StatCard
          label="Deposit Variance"
          value={formatINR(summary.variance)}
          icon={<ShieldAlert className="w-4 h-4 text-danger-ink" />}
          iconBgClass="bg-danger-tint"
          caption={`${summary.variancePercent}% of claimed cash`}
          valueClassName={summary.variance > 0 ? "text-danger-ink" : undefined}
        />
        <StatCard
          label="Missing Deposit Evidence"
          value={String(summary.missingEvidence)}
          icon={<FileWarning className="w-4 h-4 text-warning-ink" />}
          iconBgClass="bg-warning-tint"
          caption="Claims lacking UTR or slip image"
        />
      </section>

      {/* Dynamic Bank Account Reconciliation Table */}
      <Card className="p-4 md:p-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[16px] font-semibold">
            Bank Account Cash Deposit Reconciliation ({filteredRows.length} rows)
          </h2>
          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Account columns are dynamically configured per store. Attach deposit slips/UTRs or manually link delayed/partial credits.
          </p>
        </div>

        {filteredRows.length === 0 ? (
          <EmptyState
            title="No cash deposit claims match your filters"
            description="Adjust your store filter, bank account filter, or date range."
            actionLabel="Show BLJ Store"
            onAction={() => {
              setSelectedStoreIds(["store_blj"]);
              setBankFilterId("all");
              setStatusFilter("all");
              setSearch("");
            }}
          />
        ) : (
          <div className="border border-light-border dark:border-dark-border rounded-[12px] overflow-x-auto max-h-[520px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface-container border-b border-light-border dark:border-dark-border">
                <tr>
                  <th className="sticky left-0 z-30 bg-light-surface dark:bg-dark-surface-container py-2.5 px-2.5 font-semibold whitespace-nowrap border-r border-light-border/60 dark:border-dark-border/60 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.06)]">
                    Date
                  </th>
                  <th className="py-2.5 px-2 font-semibold whitespace-nowrap">
                    Store
                  </th>
                  {dynamicAccounts.map((acc) => (
                    <th
                      key={acc.id}
                      className="py-2.5 px-2 font-semibold text-right whitespace-nowrap"
                    >
                      <div>{acc.displayName}</div>
                      <div className="text-[10px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {acc.accountType}
                      </div>
                    </th>
                  ))}
                  <th className="py-2.5 px-2 font-semibold text-right whitespace-nowrap">
                    Total Cash
                  </th>
                  <th className="py-2.5 px-2 font-semibold text-right whitespace-nowrap">
                    Credited
                  </th>
                  <th className="py-2.5 px-2 font-semibold text-right whitespace-nowrap">
                    Variance
                  </th>
                  <th className="py-2.5 px-2 font-semibold whitespace-nowrap">
                    Status
                  </th>
                  <th className="py-2.5 px-2.5 font-semibold text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border">
                {filteredRows.map((row) => (
                  <tr
                    key={row.rowKey}
                    className="hover:bg-light-primary-container/20 dark:hover:bg-dark-primary-container/20 transition-colors"
                  >
                    <td className="sticky left-0 z-10 bg-light-card-surface dark:bg-dark-card-surface py-2.5 px-2.5 font-medium tabular-nums whitespace-nowrap border-r border-light-border/60 dark:border-dark-border/60 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.06)]">
                      {row.date}
                    </td>
                    <td className="py-2.5 px-2 font-semibold font-mono whitespace-nowrap">
                      {row.storeCode}
                    </td>
                    {dynamicAccounts.map((acc) => {
                      const val = row.accountAmounts[acc.id];
                      return (
                        <td
                          key={acc.id}
                          className="py-2.5 px-2 text-right tabular-nums whitespace-nowrap"
                        >
                          {typeof val === "number" ? formatINR(val) : "—"}
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-2 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatINR(row.totalCash)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold tabular-nums whitespace-nowrap text-success-ink">
                      {formatINR(row.creditedInBank)}
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      <VarianceIndicator
                        variance={row.variance}
                        variancePercent={row.variancePercent}
                      />
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <ReconciliationStatusBadge status={row.status} />
                        {row.missingEvidenceCount > 0 ? (
                          <span className="text-[10px] font-semibold text-warning-ink">
                            {row.missingEvidenceCount} missing slip/UTR
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          size="sm"
                          className="h-7 px-2 text-[11px]"
                          variant="outline"
                          onClick={() =>
                            setEvidenceRow({
                              storeId: row.storeId,
                              date: row.date,
                              claimIds: row.claimIds,
                            })
                          }
                        >
                          Evidence
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 px-2 text-[11px]"
                          variant={
                            row.status === "matched" ? "ghost" : "secondary"
                          }
                          onClick={() =>
                            setReviewRow({
                              storeId: row.storeId,
                              date: row.date,
                              claimIds: row.claimIds,
                            })
                          }
                        >
                          {row.status === "matched" ? "Inspect" : "Match"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AuditHistoryPanel
        logs={auditLogs.filter(
          (l) =>
            l.entityType === "cash_deposit" ||
            l.entityType === "reconciliation_match" ||
            l.entityType === "bank_statement"
        )}
        title="Cash Deposit & Evidence Audit Trail"
        limit={6}
      />

      <BankStatementUploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        reconciliationType="cash_deposit"
        onImported={({ importedCount, autoMatchedCount }) =>
          setBannerMsg(
            `Imported ${importedCount} bank statement lines and matched ${autoMatchedCount} cash deposit claim(s).`
          )
        }
      />

      <ReconciliationReviewDrawer
        open={Boolean(reviewRow)}
        onClose={() => setReviewRow(null)}
        reconciliationType="cash_deposit"
        storeId={reviewRow?.storeId ?? ""}
        date={reviewRow?.date ?? ""}
        recordIds={reviewRow?.claimIds ?? []}
      />

      <DepositEvidenceModal
        open={Boolean(evidenceRow)}
        onClose={() => setEvidenceRow(null)}
        storeId={evidenceRow?.storeId ?? ""}
        date={evidenceRow?.date ?? ""}
        claimIds={evidenceRow?.claimIds ?? []}
      />
    </div>
  );
}
