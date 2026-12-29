"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Settings2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { DateRangeFilter } from "@/components/admin/shared/date-range-filter";
import { StoreMultiSelect } from "@/components/admin/shared/store-multi-select";
import { ReconciliationStatusBadge } from "@/components/admin/shared/reconciliation-status-badge";
import {
  BUSY_EXPORT_HEADERS,
  buildBusyExportPreviewRows,
  exportBusyFile,
  validateBusyExportRows,
} from "@/lib/calculations/busy-export";
import { formatINR } from "@/lib/currency";
import { useAdminStore } from "@/stores/admin-store";
import type { BusyEntryCategory, BusyExportBatch } from "@/models/admin";

export function BusyExportView() {
  const stores = useAdminStore((s) => s.stores);
  const dailyRecords = useAdminStore((s) => s.dailyRecords);
  const digitalCollections = useAdminStore((s) => s.digitalCollections);
  const cashDepositClaims = useAdminStore((s) => s.cashDepositClaims);
  const matches = useAdminStore((s) => s.matches);
  const ledgerMappings = useAdminStore((s) => s.ledgerMappings);
  const exportBatches = useAdminStore((s) => s.exportBatches);
  const dateFrom = useAdminStore((s) => s.dateFrom);
  const dateTo = useAdminStore((s) => s.dateTo);
  const setPeriodRange = useAdminStore((s) => s.setPeriodRange);
  const resetPeriodRange = useAdminStore((s) => s.resetPeriodRange);
  const updateLedgerMapping = useAdminStore((s) => s.updateLedgerMapping);
  const recordBusyExportBatch = useAdminStore((s) => s.recordBusyExportBatch);

  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>([
    "store_blj",
    "store_ldm",
  ]);
  const [selectedCategories, setSelectedCategories] = useState<
    BusyEntryCategory[]
  >(["digital_settlement", "cash_deposit", "petty_cash", "wd_transfer"]);
  const [includePending, setIncludePending] = useState(false);
  const [exportFormat, setExportFormat] = useState<"xlsx" | "csv">("xlsx");
  const [mappingOpen, setMappingOpen] = useState(false);
  const [exportSuccess, setExportSuccess] = useState("");

  const previewRows = useMemo(
    () =>
      buildBusyExportPreviewRows({
        stores,
        dailyRecords,
        digitalCollections,
        cashDepositClaims,
        matches,
        mappings: ledgerMappings,
        dateFrom,
        dateTo,
        selectedStoreIds,
        categories: selectedCategories,
        includePending,
      }),
    [
      stores,
      dailyRecords,
      digitalCollections,
      cashDepositClaims,
      matches,
      ledgerMappings,
      dateFrom,
      dateTo,
      selectedStoreIds,
      selectedCategories,
      includePending,
    ]
  );

  const validation = useMemo(
    () => validateBusyExportRows(previewRows),
    [previewRows]
  );

  const toggleCategory = (cat: BusyEntryCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleExport = (fmt: "csv" | "xlsx") => {
    if (!validation.isValid) return;
    const filename = `BLJ_Busy_Export_${dateFrom}_to_${dateTo}`;
    exportBusyFile(previewRows, fmt, filename);

    const batch: BusyExportBatch = {
      id: `busy_${Date.now()}`,
      dateFrom,
      dateTo,
      selectedStores:
        selectedStoreIds.length > 0
          ? selectedStoreIds
          : stores.map((s) => s.id),
      categories: selectedCategories,
      includePending,
      totalRows: validation.totalRows,
      totalDebit: validation.totalDebit,
      totalCredit: validation.totalCredit,
      format: fmt,
      exportStatus: "exported",
      exportedBy: "Ramesh Kumar (Admin)",
      createdAt: new Date().toISOString(),
    };
    recordBusyExportBatch(batch);
    setExportSuccess(
      `Generated ${filename}.${fmt} with ${validation.totalRows} balanced voucher lines.`
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0 flex-1 max-w-xl">
          <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px] tracking-[-0.4px] md:tracking-[-0.5px]">
            Data Export in Busy Format
          </h1>
          <p className="text-[13px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Draft accounting export with configurable ledger mappings and balanced voucher checks.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <Button
            size="sm"
            variant="outline"
            className="h-9 px-3.5 text-[13px]"
            onClick={() => setMappingOpen(true)}
          >
            <Settings2 className="w-4 h-4" />
            Configure Ledger Mappings
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-9 px-3.5 text-[13px]"
            disabled={!validation.isValid}
            onClick={() => handleExport("csv")}
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button
            size="sm"
            className="h-9 px-3.5 text-[13px]"
            disabled={!validation.isValid}
            onClick={() => handleExport("xlsx")}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export XLSX
          </Button>
        </div>
      </div>

      {exportSuccess ? (
        <div className="rounded-[8px] bg-success-tint text-success-ink px-4 py-2.5 text-[13px] font-semibold flex items-center justify-between gap-2">
          <span>{exportSuccess}</span>
          <button
            type="button"
            onClick={() => setExportSuccess("")}
            className="text-[12px] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Draft Template Notice */}
      <div className="rounded-[8px] border border-warning/35 bg-warning-tint/60 p-3.5 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-warning-ink shrink-0 mt-0.5" />
        <div className="text-[12px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <strong className="text-light-on-surface dark:text-dark-on-surface">
            Draft Busy Format Configuration:
          </strong>{" "}
          Using the client&apos;s exact 6-column schema (
          <code className="font-mono font-semibold">
            {BUSY_EXPORT_HEADERS.join(", ")}
          </code>
          ). Ledger names and voucher prefixes remain configurable via{" "}
          <button
            type="button"
            onClick={() => setMappingOpen(true)}
            className="font-semibold text-light-primary dark:text-dark-primary underline cursor-pointer"
          >
            Configure Ledger Mappings
          </button>{" "}
          once final Busy chart-of-accounts names are confirmed.
        </div>
      </div>

      {/* Filters & Category Selection */}
      <Card className="p-3.5 md:p-4 flex flex-col gap-3">
        <DateRangeFilter
          dateFrom={dateFrom}
          dateTo={dateTo}
          onApply={setPeriodRange}
          onReset={resetPeriodRange}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-light-border dark:border-dark-border">
          <div className="flex items-center gap-2 flex-wrap">
            <StoreMultiSelect
              stores={stores}
              selectedStoreIds={selectedStoreIds}
              onChange={setSelectedStoreIds}
            />
            <Select
              aria-label="Preferred export format"
              value={exportFormat}
              onChange={(e) =>
                setExportFormat(e.target.value as "xlsx" | "csv")
              }
              className="h-9 text-[13px]"
            >
              <option value="xlsx">Excel (.XLSX)</option>
              <option value="csv">Comma Separated (.CSV)</option>
            </Select>
          </div>

          <label className="inline-flex items-center gap-2 text-[12px] font-semibold cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={includePending}
              onChange={(e) => setIncludePending(e.target.checked)}
            />
            <span>Include unverified / pending records</span>
          </label>
        </div>

        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-light-border dark:border-dark-border">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
            Entry Categories:
          </span>
          {ledgerMappings.map((m) => {
            const active = selectedCategories.includes(m.category);
            return (
              <button
                key={m.category}
                type="button"
                onClick={() => toggleCategory(m.category)}
                className={`px-2.5 py-1 rounded-[6px] text-[12px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "bg-light-card-surface dark:bg-dark-card-surface border-light-border dark:border-dark-border text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {includePending ? (
          <div className="rounded-[8px] bg-warning-tint text-warning-ink px-3.5 py-2 text-[12px] font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Pending override enabled: unverified digital/cash entries are shown in the preview alongside approved entries.
            </span>
          </div>
        ) : null}
      </Card>

      {/* Validation Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card className="p-4 h-full flex flex-col justify-between gap-1.5">
          <p className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Voucher Lines
          </p>
          <p className="text-[22px] font-semibold tabular-nums">
            {validation.totalRows}
          </p>
        </Card>
        <Card className="p-4 h-full flex flex-col justify-between gap-1.5">
          <p className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Debit (AMOUNT_DR)
          </p>
          <p className="text-[22px] font-semibold tabular-nums">
            {formatINR(validation.totalDebit)}
          </p>
        </Card>
        <Card className="p-4 h-full flex flex-col justify-between gap-1.5">
          <p className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Credit (AMOUNT_CR)
          </p>
          <p className="text-[22px] font-semibold tabular-nums">
            {formatINR(validation.totalCredit)}
          </p>
        </Card>
        <Card className="p-4 h-full flex flex-col justify-between gap-1.5">
          <p className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Balance Check
          </p>
          <div>
            {validation.isValid ? (
              <StatusBadge tone="success">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Balanced (DR = CR)
              </StatusBadge>
            ) : (
              <StatusBadge tone="danger">
                {validation.errors[0] || "No eligible rows"}
              </StatusBadge>
            )}
          </div>
        </Card>
      </div>

      {/* Exact 6-Column Preview Table */}
      <Card className="p-4 md:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-[16px] font-semibold">
              Busy Accounting Export Preview
            </h2>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Exact 6-column Busy import format preview. Showing up to 100 voucher lines.
            </p>
          </div>
          <Button
            size="sm"
            disabled={!validation.isValid}
            onClick={() => handleExport(exportFormat)}
          >
            <Download className="w-4 h-4" />
            Download {exportFormat.toUpperCase()} ({validation.totalRows} rows)
          </Button>
        </div>

        {previewRows.length === 0 ? (
          <EmptyState
            title="No approved accounting entries in this filter"
            description="Adjust the date range, selected stores, entry categories, or enable the pending records toggle to preview draft lines."
          />
        ) : (
          <div className="border border-light-border dark:border-dark-border rounded-[12px] overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-[12px] min-w-[820px]">
              <thead className="sticky top-0 z-10 bg-light-surface dark:bg-dark-surface-container border-b border-light-border dark:border-dark-border">
                <tr>
                  {BUSY_EXPORT_HEADERS.map((h) => (
                    <th
                      key={h}
                      className={`py-2.5 px-3 font-semibold font-mono whitespace-nowrap ${
                        h === "AMOUNT_DR" || h === "AMOUNT_CR"
                          ? "text-right"
                          : "text-left"
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                  <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                    Reco State
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border">
                {previewRows.slice(0, 100).map((row) => (
                  <tr
                    key={row.meta.id}
                    className="hover:bg-light-primary-container/20 dark:hover:bg-dark-primary-container/20"
                  >
                    <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">
                      {row["VCH/BILL_DATE"]}
                    </td>
                    <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                      {row["VCH/BILL_NO"]}
                    </td>
                    <td className="py-2.5 px-3 font-medium">
                      {row.ACC_NAME}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold">
                      {row.AMOUNT_DR > 0 ? formatINR(row.AMOUNT_DR) : "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold">
                      {row.AMOUNT_CR > 0 ? formatINR(row.AMOUNT_CR) : "—"}
                    </td>
                    <td className="py-2.5 px-3 max-w-[260px] truncate">
                      {row.SHORT_NARRATION}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <ReconciliationStatusBadge
                        status={row.meta.reconciliationStatus}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Export History */}
      <Card className="p-4 md:p-5 flex flex-col gap-3">
        <h2 className="text-[16px] font-semibold">Export History</h2>
        <div className="border border-light-border dark:border-dark-border rounded-[12px] overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px] min-w-[680px]">
            <thead className="bg-light-surface dark:bg-dark-surface-container border-b border-light-border dark:border-dark-border">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Export Date</th>
                <th className="py-2.5 px-3 font-semibold">Period</th>
                <th className="py-2.5 px-3 font-semibold">Stores</th>
                <th className="py-2.5 px-3 font-semibold text-right">Rows</th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Total Debit / Credit
                </th>
                <th className="py-2.5 px-3 font-semibold">Format</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-dark-border">
              {exportBatches.map((b) => (
                <tr key={b.id}>
                  <td className="py-2.5 px-3 tabular-nums">
                    {b.createdAt.replace("T", " ").slice(0, 16)}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums">
                    {b.dateFrom} → {b.dateTo}
                  </td>
                  <td className="py-2.5 px-3">
                    {b.selectedStores.length} store(s)
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-semibold">
                    {b.totalRows}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-semibold">
                    {formatINR(b.totalDebit)}
                  </td>
                  <td className="py-2.5 px-3 uppercase font-semibold">
                    {b.format}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge tone="success">{b.exportStatus}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Configurable Ledger Mappings Dialog */}
      <ModalDialog
        open={mappingOpen}
        onClose={() => setMappingOpen(false)}
        title="Configure Busy Ledger & Voucher Mappings"
        maxWidthClass="max-w-3xl"
      >
        <div className="flex flex-col gap-3">
          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Customize account ledger names and voucher prefixes without touching export code. Changes save locally and apply immediately to previews.
          </p>
          <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-1">
            {ledgerMappings.map((m) => (
              <div
                key={m.category}
                className="rounded-[8px] border border-light-border dark:border-dark-border p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold">{m.label}</span>
                  <label className="flex items-center gap-1.5 text-[12px] font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={m.enabled}
                      onChange={(e) =>
                        updateLedgerMapping(m.category, {
                          enabled: e.target.checked,
                        })
                      }
                    />
                    <span>Enabled</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Debit Ledger
                    </label>
                    <Input
                      value={m.debitLedger}
                      onChange={(e) =>
                        updateLedgerMapping(m.category, {
                          debitLedger: e.target.value,
                        })
                      }
                      className="h-8 text-[12px] mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Credit Ledger
                    </label>
                    <Input
                      value={m.creditLedger}
                      onChange={(e) =>
                        updateLedgerMapping(m.category, {
                          creditLedger: e.target.value,
                        })
                      }
                      className="h-8 text-[12px] mt-0.5"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Voucher Prefix
                    </label>
                    <Input
                      value={m.voucherPrefix}
                      onChange={(e) =>
                        updateLedgerMapping(m.category, {
                          voucherPrefix: e.target.value.toUpperCase(),
                        })
                      }
                      className="h-8 text-[12px] mt-0.5"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-2">
            <Button size="sm" onClick={() => setMappingOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
