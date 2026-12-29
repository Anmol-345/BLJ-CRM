"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownUp,
  Banknote,
  CheckCircle2,
  Download,
  Landmark,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { StatCard } from "@/components/shared/stat-card";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge } from "@/components/shared/status-badge";
import { DateRangeFilter } from "@/components/admin/shared/date-range-filter";
import {
  ExceptionLabelBadge,
  StoreCashStatusBadge,
} from "@/components/admin/shared/reconciliation-status-badge";
import { StoreDetailDrawer } from "./store-detail-drawer";
import {
  aggregateStorePeriodSummary,
  computeAdminDashboardTotals,
  enumerateDatesInRange,
} from "@/lib/calculations/admin-cash";
import { detectLeakageExceptions } from "@/lib/calculations/leakage-detector";
import { formatINR, formatLakhsCompact } from "@/lib/currency";
import { downloadCsv } from "@/lib/utils";
import { useAdminStore } from "@/stores/admin-store";
import { useUiStore } from "@/stores/ui-store";
import type { StoreCashStatus } from "@/models/admin";

type SortColumn =
  | "code"
  | "openingCash"
  | "revenue"
  | "swipe"
  | "cashDeposits"
  | "pettyPlusWd"
  | "reportedClosingCash";

export function AdminDashboardView() {
  const stores = useAdminStore((s) => s.stores);
  const dailyRecords = useAdminStore((s) => s.dailyRecords);
  const digitalCollections = useAdminStore((s) => s.digitalCollections);
  const cashDepositClaims = useAdminStore((s) => s.cashDepositClaims);
  const bankLines = useAdminStore((s) => s.bankLines);
  const matches = useAdminStore((s) => s.matches);
  const cashConfig = useAdminStore((s) => s.cashConfig);
  const leakageThresholds = useAdminStore((s) => s.leakageThresholds);
  const exceptionStatusOverrides = useAdminStore(
    (s) => s.exceptionStatusOverrides
  );
  const updateExceptionStatus = useAdminStore((s) => s.updateExceptionStatus);

  const dateFrom = useAdminStore((s) => s.dateFrom);
  const dateTo = useAdminStore((s) => s.dateTo);
  const referenceDate = useAdminStore((s) => s.referenceDate);
  const setPeriodRange = useAdminStore((s) => s.setPeriodRange);
  const resetPeriodRange = useAdminStore((s) => s.resetPeriodRange);

  const [search, setSearch] = useState("");
  const globalSearch = useUiStore((s) => s.globalSearch);

  useEffect(() => {
    setSearch(globalSearch);
    setPage(1);
  }, [globalSearch]);
  const [statusFilter, setStatusFilter] = useState<"all" | StoreCashStatus>(
    "all"
  );
  const [sortCol, setSortCol] = useState<SortColumn>("code");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(26);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [showAllAlerts, setShowAllAlerts] = useState(false);

  const storeSummaries = useMemo(
    () =>
      stores.map((store) =>
        aggregateStorePeriodSummary(
          store,
          dailyRecords,
          dateFrom,
          dateTo,
          cashConfig
        )
      ),
    [stores, dailyRecords, dateFrom, dateTo, cashConfig]
  );

  const totals = useMemo(
    () => computeAdminDashboardTotals(storeSummaries),
    [storeSummaries]
  );

  const exceptions = useMemo(() => {
    const expectedDates = enumerateDatesInRange(dateFrom, dateTo);
    const periodDaily = dailyRecords.filter(
      (r) => r.businessDate >= dateFrom && r.businessDate <= dateTo
    );
    const periodDigital = digitalCollections.filter(
      (c) => c.collectionDate >= dateFrom && c.collectionDate <= dateTo
    );
    const periodClaims = cashDepositClaims.filter(
      (c) => c.depositDate >= dateFrom && c.depositDate <= dateTo
    );

    return detectLeakageExceptions({
      stores,
      dailyRecords: periodDaily,
      digitalCollections: periodDigital,
      cashDepositClaims: periodClaims,
      bankLines,
      matches,
      thresholds: leakageThresholds,
      cashConfig,
      expectedDates,
      referenceDate,
    }).map((exc) => ({
      ...exc,
      status: exceptionStatusOverrides[exc.id] ?? exc.status,
    }));
  }, [
    stores,
    dailyRecords,
    digitalCollections,
    cashDepositClaims,
    bankLines,
    matches,
    leakageThresholds,
    cashConfig,
    dateFrom,
    dateTo,
    referenceDate,
    exceptionStatusOverrides,
  ]);

  const openExceptions = exceptions.filter((e) => e.status === "open");

  const filteredSummaries = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = storeSummaries.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.store.code.toLowerCase().includes(q) ||
        s.store.name.toLowerCase().includes(q) ||
        s.store.location.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortCol === "code") {
        return a.store.code.localeCompare(b.store.code) * mul;
      }
      return (a[sortCol] - b[sortCol]) * mul;
    });
  }, [storeSummaries, search, statusFilter, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredSummaries.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleSummaries = filteredSummaries.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const selectedSummary =
    storeSummaries.find((s) => s.store.id === selectedStoreId) ?? null;

  const toggleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir(col === "code" ? "asc" : "desc");
    }
  };

  const handleExportStoresCsv = () => {
    const rows: (string | number)[][] = [
      [
        "Store Name",
        "Opening Cash",
        "Revenue",
        "Swipe",
        "Cash Dep",
        "Petty Cash + WD",
        "Closing Cash",
        "Expected Closing Cash",
        "Cash Variance",
        "Status",
      ],
      ...filteredSummaries.map((s) => [
        s.store.code,
        s.openingCash,
        s.revenue,
        s.swipe,
        s.cashDeposits,
        s.pettyPlusWd,
        s.reportedClosingCash,
        s.expectedClosingCash,
        s.cashDifference,
        s.status,
      ]),
    ];
    downloadCsv(`BLJ_All_Stores_Cash_${dateFrom}_to_${dateTo}.csv`, rows);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px] tracking-[-0.4px] md:tracking-[-0.5px] text-light-on-surface dark:text-dark-on-surface">
            Dashboard
          </h1>
          <p className="text-[13px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Cash position and financial overview across all stores ({dateFrom} to{" "}
            {dateTo}).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportStoresCsv}
            className="h-9 px-3.5 text-[13px]"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Unified Duration Filter Bar */}
      <Card className="p-3.5 md:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <DateRangeFilter
          dateFrom={dateFrom}
          dateTo={dateTo}
          onApply={(f, t) => {
            setPeriodRange(f, t);
            setPage(1);
          }}
          onReset={() => {
            resetPeriodRange();
            setPage(1);
          }}
        />
        <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
          {stores.length} stores · {enumerateDatesInRange(dateFrom, dateTo).length} day(s)
        </span>
      </Card>

      {/* Administrative Cash KPI Strip (No Revenue/Sales Analytics Charts) */}
      <section
        aria-label="Cash control summary"
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4"
      >
        <StatCard
          label="Total Opening Cash"
          value={formatLakhsCompact(totals.totalOpeningCash)}
          icon={<Wallet className="w-4 h-4 text-light-primary" />}
          iconBgClass="bg-light-primary-container dark:bg-dark-primary-container"
          caption={`${stores.length} configured stores`}
        />
        <StatCard
          label="Total Cash Deposited"
          value={formatLakhsCompact(totals.totalCashDeposited)}
          icon={<Landmark className="w-4 h-4 text-success-ink" />}
          iconBgClass="bg-success-tint"
          caption="Claimed bank deposits"
        />
        <StatCard
          label="Total Petty Cash + WD"
          value={formatLakhsCompact(totals.totalPettyPlusWd)}
          icon={<Banknote className="w-4 h-4 text-warning-ink" />}
          iconBgClass="bg-warning-tint"
          caption={`Petty ${formatINR(totals.totalPettyExpenses)} · WD ${formatINR(
            totals.totalWdOutflows
          )}`}
        />
        <StatCard
          label="Total Closing Cash"
          value={formatLakhsCompact(totals.totalClosingCash)}
          icon={<CheckCircle2 className="w-4 h-4 text-light-primary" />}
          iconBgClass="bg-light-primary-container dark:bg-dark-primary-container"
          caption={`Net variance ${formatINR(totals.netCashVariance)}`}
          valueClassName={
            totals.netCashVariance < 0 ? "text-danger-ink" : undefined
          }
        />
        <div className="col-span-2 md:col-span-1">
          <StatCard
            label="Stores with Discrepancies"
            value={String(totals.storesWithDiscrepancies)}
            icon={<ShieldAlert className="w-4 h-4 text-danger-ink" />}
            iconBgClass="bg-danger-tint"
            badge={
              totals.storesMissingEntries > 0 ? (
                <StatusBadge tone="warning">
                  {totals.storesMissingEntries} missing entry
                </StatusBadge>
              ) : (
                <StatusBadge tone="success">All entries filed</StatusBadge>
              )
            }
            caption={`${openExceptions.length} open control alerts`}
          />
        </div>
      </section>

      {/* Pilferage & Financial Control Exception Monitor */}
      {openExceptions.length > 0 && (
        <Card className="p-4 flex flex-col gap-3">
          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-[8px] bg-warning-tint text-warning-ink flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Control & Investigation Queue ({openExceptions.length})
                </h2>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Neutral review indicators for cash variances, missing entries, unreferenced WD transfers, and deposit gaps
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="shrink-0 whitespace-nowrap"
              onClick={() => setShowAllAlerts((v) => !v)}
            >
              {showAllAlerts
                ? "Collapse Queue"
                : `View All (${openExceptions.length})`}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {(showAllAlerts
              ? openExceptions
              : openExceptions.slice(0, 3)
            ).map((exc) => (
              <div
                key={exc.id}
                className="rounded-[8px] border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface-container p-3 flex flex-col justify-between gap-2"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <ExceptionLabelBadge label={exc.label} />
                    <span className="text-[11px] font-medium tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {exc.date}
                    </span>
                  </div>
                  <p className="text-[13px] font-semibold mt-0.5">{exc.title}</p>
                  <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {exc.description}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-light-border/60 dark:border-dark-border/60">
                  <button
                    type="button"
                    onClick={() => setSelectedStoreId(exc.storeId)}
                    className="text-[11px] font-semibold text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                  >
                    Inspect {exc.storeCode}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateExceptionStatus(
                        exc.id,
                        "reviewed",
                        "Marked reviewed from Dashboard alert queue"
                      )
                    }
                    className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                  >
                    Mark Reviewed
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Main All-Stores Table */}
      <Card className="p-4 md:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              All Stores Cash Register ({filteredSummaries.length})
            </h2>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Click any store row to inspect physical cash movements, WD transfers, and reconciliation links
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search store code or city..."
              wrapperClassName="w-full sm:w-56"
              className="h-9 rounded-[6px] text-[13px]"
            />
            <Select
              aria-label="Filter by reconciliation status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | StoreCashStatus);
                setPage(1);
              }}
              className="h-9 text-[13px]"
            >
              <option value="all">All Statuses</option>
              <option value="discrepancy">Discrepancies Only</option>
              <option value="pending">Pending / Partial Entry</option>
              <option value="missing">Missing Entries</option>
              <option value="matched">Matched</option>
            </Select>
          </div>
        </div>

        <div className="border border-light-border dark:border-dark-border rounded-[12px] overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-[13px] min-w-[920px]">
            <thead className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface-container border-b border-light-border dark:border-dark-border">
              <tr>
                <SortableTh
                  label="Store Name"
                  active={sortCol === "code"}
                  dir={sortDir}
                  onClick={() => toggleSort("code")}
                  stickyLeft
                />
                <SortableTh
                  label="Opening Cash"
                  align="right"
                  active={sortCol === "openingCash"}
                  dir={sortDir}
                  onClick={() => toggleSort("openingCash")}
                />
                <SortableTh
                  label="Revenue (Ctx)"
                  align="right"
                  active={sortCol === "revenue"}
                  dir={sortDir}
                  onClick={() => toggleSort("revenue")}
                />
                <SortableTh
                  label="Swipe (Ctx)"
                  align="right"
                  active={sortCol === "swipe"}
                  dir={sortDir}
                  onClick={() => toggleSort("swipe")}
                />
                <SortableTh
                  label="Cash Dep"
                  align="right"
                  active={sortCol === "cashDeposits"}
                  dir={sortDir}
                  onClick={() => toggleSort("cashDeposits")}
                />
                <SortableTh
                  label="Petty Cash + WD"
                  align="right"
                  active={sortCol === "pettyPlusWd"}
                  dir={sortDir}
                  onClick={() => toggleSort("pettyPlusWd")}
                  className="border-r-4 border-light-surface-container dark:border-dark-surface"
                />
                <SortableTh
                  label="Closing Cash"
                  align="right"
                  active={sortCol === "reportedClosingCash"}
                  dir={sortDir}
                  onClick={() => toggleSort("reportedClosingCash")}
                />
                <th className="py-3 px-3.5 font-semibold text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Status / Diff
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-dark-border">
              {visibleSummaries.map((s) => {
                const isDiscrepant = s.status === "discrepancy";
                const isMissing = s.status === "missing" || s.missingDays > 0;
                return (
                  <tr
                    key={s.store.id}
                    onClick={() => setSelectedStoreId(s.store.id)}
                    className={`cursor-pointer transition-colors hover:bg-light-primary-container/25 dark:hover:bg-dark-primary-container/20 ${
                      isDiscrepant
                        ? "bg-danger-tint/20"
                        : isMissing
                        ? "bg-warning-tint/15"
                        : ""
                    }`}
                  >
                    <td className="sticky left-0 z-10 bg-light-card-surface dark:bg-dark-card-surface py-3 px-3.5 border-r border-light-border/60 dark:border-dark-border/60">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold font-mono text-light-on-surface dark:text-dark-on-surface">
                          {s.store.code}
                        </span>
                        <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate max-w-[130px]">
                          {s.store.location}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3.5 text-right tabular-nums">
                      {formatINR(s.openingCash)}
                    </td>
                    <td className="py-3 px-3.5 text-right tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatINR(s.revenue)}
                    </td>
                    <td className="py-3 px-3.5 text-right tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatINR(s.swipe)}
                    </td>
                    <td className="py-3 px-3.5 text-right tabular-nums font-medium">
                      {formatINR(s.cashDeposits)}
                    </td>
                    <td className="py-3 px-3.5 text-right tabular-nums border-r-4 border-light-surface-container dark:border-dark-surface">
                      <div className="font-medium">{formatINR(s.pettyPlusWd)}</div>
                      {s.wdOutflows > 0 ? (
                        <div className="text-[11px] text-light-primary dark:text-dark-primary">
                          WD {formatINR(s.wdOutflows)}
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3 px-3.5 text-right tabular-nums font-semibold">
                      {formatINR(s.reportedClosingCash)}
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      <div className="inline-flex flex-col items-end gap-0.5">
                        <StoreCashStatusBadge status={s.status} />
                        {s.cashDifference !== 0 ? (
                          <span
                            className={`text-[11px] font-semibold tabular-nums ${
                              s.cashDifference < 0
                                ? "text-danger-ink"
                                : "text-warning-ink"
                            }`}
                          >
                            {s.cashDifference > 0 ? "+" : ""}
                            {formatINR(s.cashDifference)}
                          </span>
                        ) : s.missingDays > 0 ? (
                          <span className="text-[11px] text-warning-ink">
                            {s.missingDays}d missing
                          </span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <Select
              value={String(pageSize)}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-8 text-[12px] py-0.5"
            >
              <option value="10">10</option>
              <option value="15">15</option>
              <option value="26">All ({stores.length})</option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      <StoreDetailDrawer
        open={Boolean(selectedSummary)}
        onClose={() => setSelectedStoreId(null)}
        summary={selectedSummary}
        dateFrom={dateFrom}
        dateTo={dateTo}
      />
    </div>
  );
}

function SortableTh({
  label,
  active,
  dir,
  onClick,
  align = "left",
  stickyLeft = false,
  className = "",
}: {
  label: string;
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
  align?: "left" | "right";
  stickyLeft?: boolean;
  className?: string;
}) {
  return (
    <th
      className={`py-3 px-3.5 font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap ${
        align === "right" ? "text-right" : "text-left"
      } ${
        stickyLeft
          ? "sticky left-0 z-30 bg-light-surface dark:bg-dark-surface-container border-r border-light-border/60 dark:border-dark-border/60"
          : ""
      } ${className}`}
    >
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 cursor-pointer hover:text-light-on-surface dark:hover:text-dark-on-surface ${
          align === "right" ? "flex-row-reverse" : ""
        }`}
      >
        <span>{label}</span>
        <ArrowDownUp
          className={`w-3.5 h-3.5 ${
            active ? "text-light-primary dark:text-dark-primary" : "opacity-45"
          } ${active && dir === "desc" ? "rotate-180" : ""}`}
        />
      </button>
    </th>
  );
}
