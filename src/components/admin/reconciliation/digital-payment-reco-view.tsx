"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Download,
  Play,
  QrCode,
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
import {
  calculateVarianceAndPercent,
  computeDigitalRecoTableRows,
  getDynamicColumnsForSelection,
} from "@/lib/calculations/reconciliation-engine";
import { formatINR } from "@/lib/currency";
import { downloadCsv } from "@/lib/utils";
import { useAdminStore } from "@/stores/admin-store";
import type { ReconciliationStatus } from "@/models/admin";

export function DigitalPaymentRecoView() {
  const searchParams = useSearchParams();
  const storeParam = searchParams.get("store");

  const stores = useAdminStore((s) => s.stores);
  const machines = useAdminStore((s) => s.paymentMachines);
  const bankAccounts = useAdminStore((s) => s.bankAccounts);
  const digitalCollections = useAdminStore((s) => s.digitalCollections);
  const matches = useAdminStore((s) => s.matches);
  const bankUploads = useAdminStore((s) => s.bankUploads);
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
  const [statusFilter, setStatusFilter] = useState<"all" | ReconciliationStatus>(
    "all"
  );
  const [bankFilterId, setBankFilterId] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [reviewRow, setReviewRow] = useState<{
    storeId: string;
    date: string;
    recordIds: string[];
  } | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string>("");

  useEffect(() => {
    if (storeParam) {
      setSelectedStoreIds([storeParam]);
    }
  }, [storeParam]);

  useEffect(() => {
    setReviewRow(null);
  }, [selectedStoreIds]);

  const rawRows = useMemo(
    () =>
      computeDigitalRecoTableRows({
        collections: digitalCollections,
        matches,
        stores,
        machines,
        dateFrom,
        dateTo,
        selectedStoreIds,
        bankAccountFilterId: bankFilterId === "all" ? undefined : bankFilterId,
        referenceDate,
      }),
    [
      digitalCollections,
      matches,
      stores,
      machines,
      dateFrom,
      dateTo,
      selectedStoreIds,
      bankFilterId,
      referenceDate,
    ]
  );

  // Determine dynamic machine columns based on selected stores (or stores present in rows)
  const activeStoreIdsInRows = useMemo(
    () => Array.from(new Set(rawRows.map((r) => r.storeId))),
    [rawRows]
  );

  const dynamicMachines = useMemo(() => {
    const scope =
      selectedStoreIds.length > 0 ? selectedStoreIds : activeStoreIdsInRows;
    let cols = getDynamicColumnsForSelection(machines, scope);
    if (bankFilterId !== "all") {
      cols = cols.filter((m) => m.bankAccountId === bankFilterId);
    }
    return cols;
  }, [machines, selectedStoreIds, activeStoreIdsInRows, bankFilterId]);

  const visibleBankAccounts = useMemo(() => {
    const scope =
      selectedStoreIds.length > 0 ? selectedStoreIds : activeStoreIdsInRows;
    return bankAccounts.filter((a) => scope.includes(a.storeId));
  }, [bankAccounts, selectedStoreIds, activeStoreIdsInRows]);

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
    let totalDigital = 0;
    let totalCredited = 0;
    let pendingCount = 0;
    let reviewCount = 0;
    for (const r of filteredRows) {
      totalDigital += r.totalDigital;
      totalCredited += r.creditedInBank;
      if (r.status === "pending_settlement" || r.status === "probable_match") {
        pendingCount += 1;
      }
      if (r.status === "needs_review" || r.status === "unmatched") {
        reviewCount += 1;
      }
    }
    const varianceMetrics = calculateVarianceAndPercent(
      totalDigital,
      totalCredited
    );
    return {
      totalDigital,
      totalCredited,
      ...varianceMetrics,
      pendingCount,
      reviewCount,
    };
  }, [filteredRows]);

  const handleRunAutoMatch = () => {
    const count = runAutoReconciliation("digital");
    setBannerMsg(
      count > 0
        ? `Auto-matcher created ${count} new digital settlement match candidate(s).`
        : "Auto-matcher checked all pending collections; no new bank statement credits available to allocate."
    );
  };

  const handleExportCsv = () => {
    const headers = [
      "Date",
      "Store",
      ...dynamicMachines.map((m) => m.displayName),
      "Total Digital",
      "Credited in Bank",
      "Variance",
      "Variance %",
      "Status",
    ];
    const rows: (string | number)[][] = [
      headers,
      ...filteredRows.map((r) => [
        r.date,
        r.storeCode,
        ...dynamicMachines.map((m) => r.machineAmounts[m.id] ?? 0),
        r.totalDigital,
        r.creditedInBank,
        r.variance,
        `${r.variancePercent}%`,
        r.status,
      ]),
    ];
    downloadCsv(`BLJ_Digital_Payment_Reco_${dateFrom}_to_${dateTo}.csv`, rows);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px] tracking-[-0.4px] md:tracking-[-0.5px]">
            Digital Payment Reco
          </h1>
          <p className="text-[13px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Compare machine-wise reported digital collections against actual bank statement credits.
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
            {visibleBankAccounts.map((acc) => (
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
            <option value="probable_match">Probable Match</option>
            <option value="pending_settlement">Pending Settlement</option>
            <option value="partially_matched">Partially Matched</option>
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

      {/* Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          label="Total Digital Reported"
          value={formatINR(summary.totalDigital)}
          icon={<QrCode className="w-4 h-4 text-light-primary" />}
          iconBgClass="bg-light-primary-container dark:bg-dark-primary-container"
          caption={`${dynamicMachines.length} configured machine(s)`}
        />
        <StatCard
          label="Credited in Bank"
          value={formatINR(summary.totalCredited)}
          icon={<CheckCircle2 className="w-4 h-4 text-success-ink" />}
          iconBgClass="bg-success-tint"
          caption={`Matched from ${bankUploads.length} statement upload(s)`}
        />
        <StatCard
          label="Net Variance"
          value={formatINR(summary.variance)}
          icon={<ShieldAlert className="w-4 h-4 text-danger-ink" />}
          iconBgClass="bg-danger-tint"
          caption={`${summary.variancePercent}% of reported digital`}
          valueClassName={summary.variance > 0 ? "text-danger-ink" : undefined}
        />
        <StatCard
          label="Pending / Review Queue"
          value={`${summary.pendingCount + summary.reviewCount}`}
          icon={<Clock className="w-4 h-4 text-warning-ink" />}
          iconBgClass="bg-warning-tint"
          caption={`${summary.pendingCount} T+ pending · ${summary.reviewCount} review`}
        />
      </section>

      {/* Dynamic Machine-Level Reconciliation Table */}
      <Card className="p-4 md:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-[16px] font-semibold">
              Machine-Wise Digital Reconciliation ({filteredRows.length} rows)
            </h2>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Columns adapt automatically to each selected store&apos;s payment machines. Supports T+1 and batched nodal credits.
            </p>
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <EmptyState
            title="No digital collections match your filters"
            description="Adjust the store selection, date range, or status filter to inspect digital payment settlements."
            actionLabel="Show BLJ Store"
            onAction={() => {
              setSelectedStoreIds(["store_blj"]);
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
                  {dynamicMachines.map((mach) => (
                    <th
                      key={mach.id}
                      className="py-2.5 px-2 font-semibold text-right whitespace-nowrap"
                    >
                      <div>{mach.displayName}</div>
                      <div className="text-[10px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {mach.provider} · T+{mach.settlementLagDays}
                      </div>
                    </th>
                  ))}
                  <th className="py-2.5 px-2 font-semibold text-right whitespace-nowrap">
                    Total Digital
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
                    {dynamicMachines.map((mach) => {
                      const val = row.machineAmounts[mach.id];
                      return (
                        <td
                          key={mach.id}
                          className="py-2.5 px-2 text-right tabular-nums whitespace-nowrap"
                        >
                          {typeof val === "number" ? formatINR(val) : "—"}
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-2 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatINR(row.totalDigital)}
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
                      <ReconciliationStatusBadge status={row.status} />
                    </td>
                    <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      <Button
                        size="sm"
                        className="h-7 px-2.5 text-[11px]"
                        variant={
                          row.status === "matched" ? "ghost" : "secondary"
                        }
                        onClick={() =>
                          setReviewRow({
                            storeId: row.storeId,
                            date: row.date,
                            recordIds: row.recordIds,
                          })
                        }
                      >
                        {row.status === "matched" ? "Inspect" : "Review / Match"}
                      </Button>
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
            l.entityType === "reconciliation_match" ||
            l.entityType === "bank_statement"
        )}
        title="Digital Reconciliation & Statement Audit Trail"
        limit={6}
      />

      <BankStatementUploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        reconciliationType="digital"
        onImported={({ importedCount, autoMatchedCount }) =>
          setBannerMsg(
            `Imported ${importedCount} bank statement lines and created ${autoMatchedCount} new digital match suggestion(s).`
          )
        }
      />

      <ReconciliationReviewDrawer
        open={Boolean(reviewRow)}
        onClose={() => setReviewRow(null)}
        reconciliationType="digital"
        storeId={reviewRow?.storeId ?? ""}
        date={reviewRow?.date ?? ""}
        recordIds={reviewRow?.recordIds ?? []}
      />
    </div>
  );
}
