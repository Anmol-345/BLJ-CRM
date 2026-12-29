"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Upload,
} from "lucide-react";
import { ModalDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatINR } from "@/lib/currency";
import {
  autoSuggestColumnMapping,
  parseStatementSpreadsheet,
  validateAndNormalizeStatementRows,
} from "@/lib/calculations/reconciliation-engine";
import { useAdminStore } from "@/stores/admin-store";
import type {
  BankStatementLine,
  BankStatementUpload,
  StatementColumnMapping,
  StatementFileType,
} from "@/models/admin";

interface BankStatementUploadDialogProps {
  open: boolean;
  onClose: () => void;
  defaultBankAccountId?: string;
  onImported?: (info: { importedCount: number; autoMatchedCount: number }) => void;
  reconciliationType: "digital" | "cash_deposit";
}

export function BankStatementUploadDialog({
  open,
  onClose,
  defaultBankAccountId,
  onImported,
  reconciliationType,
}: BankStatementUploadDialogProps) {
  const bankAccounts = useAdminStore((s) => s.bankAccounts);
  const stores = useAdminStore((s) => s.stores);
  const existingLines = useAdminStore((s) => s.bankLines);
  const importBankStatement = useAdminStore((s) => s.importBankStatement);
  const runAutoReconciliation = useAdminStore((s) => s.runAutoReconciliation);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedBankId, setSelectedBankId] = useState<string>(
    defaultBankAccountId || bankAccounts[0]?.id || ""
  );
  const [fileName, setFileName] = useState("");
  const [fileType, setFileType] = useState<StatementFileType>("csv");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string | number>[]>([]);
  const [mapping, setMapping] = useState<StatementColumnMapping>({
    transactionDate: "",
    description: "",
    credit: "",
    debit: "",
    referenceNumber: "",
    balance: "",
  });
  const [parseError, setParseError] = useState("");

  const storeMap = useMemo(
    () => new Map(stores.map((s) => [s.id, s])),
    [stores]
  );

  const effectiveBankId = selectedBankId || bankAccounts[0]?.id || "";

  const validatedRows = useMemo(() => {
    if (rawRows.length === 0 || !effectiveBankId) return [];
    return validateAndNormalizeStatementRows(
      rawRows,
      mapping,
      effectiveBankId,
      existingLines
    );
  }, [rawRows, mapping, effectiveBankId, existingLines]);

  const stats = useMemo(() => {
    let validUnique = 0;
    let duplicates = 0;
    let invalid = 0;
    for (const r of validatedRows) {
      if (!r.isValid) invalid += 1;
      else if (r.isDuplicate) duplicates += 1;
      else validUnique += 1;
    }
    return { validUnique, duplicates, invalid, total: validatedRows.length };
  }, [validatedRows]);

  const resetState = () => {
    setStep(1);
    setFileName("");
    setHeaders([]);
    setRawRows([]);
    setParseError("");
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError("");
    try {
      const parsed = await parseStatementSpreadsheet(file);
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setParseError("No data rows found in the uploaded file.");
        return;
      }
      setFileName(file.name);
      setFileType(parsed.fileType);
      setHeaders(parsed.headers);
      setRawRows(parsed.rows);
      setMapping(autoSuggestColumnMapping(parsed.headers));
      setStep(2);
    } catch {
      setParseError(
        "Unable to parse file. Please upload a valid CSV, XLS, or XLSX bank statement."
      );
    }
  };

  const handleLoadSampleFile = () => {
    setParseError("");
    const sampleHeaders = [
      "Txn Date",
      "Particulars",
      "UTR / Ref No",
      "Credit Amount",
      "Debit Amount",
      "Running Balance",
    ];
    const sampleRows: Record<string, string | number>[] =
      reconciliationType === "digital"
        ? [
            {
              "Txn Date": "28/12/2026",
              Particulars: "RAZORPAY NODAL CR BLJ DEC27",
              "UTR / Ref No": "STL-BLJ-5728-20261227",
              "Credit Amount": 17200,
              "Debit Amount": 0,
              "Running Balance": 1824500,
            },
            {
              "Txn Date": "28/12/2026",
              Particulars: "NEFT PAYTM POS 40050300 DEC27",
              "UTR / Ref No": "PT9982104",
              "Credit Amount": 19800,
              "Debit Amount": 0,
              "Running Balance": 1844300,
            },
            {
              "Txn Date": "29/12/2026",
              Particulars: "HDFC POS 40008328 SETTLEMENT DEC28",
              "UTR / Ref No": "STL-BLJ-8328-20261228",
              "Credit Amount": 22100,
              "Debit Amount": 0,
              "Running Balance": 1866400,
            },
          ]
        : [
            {
              "Txn Date": "28/12/2026",
              Particulars: "BY CASH DEPOSIT BLJ HDFC 08860 DEC28",
              "UTR / Ref No": "UTR-HDFC-20261228",
              "Credit Amount": 46000,
              "Debit Amount": 0,
              "Running Balance": 1892100,
            },
            {
              "Txn Date": "28/12/2026",
              Particulars: "BY CASH DEPOSIT PNB 0920 DEC28",
              "UTR / Ref No": "UTR-PNB-20261228",
              "Credit Amount": 22000,
              "Debit Amount": 0,
              "Running Balance": 1914100,
            },
            {
              "Txn Date": "27/12/2026",
              Particulars: "SBI CDM BAREILLY BRANCH BULK DEPOSIT 22000",
              "UTR / Ref No": "CDM-BRL-88120",
              "Credit Amount": 22000,
              "Debit Amount": 0,
              "Running Balance": 1936100,
            },
          ];

    setFileName(
      reconciliationType === "digital"
        ? "Sample_Nodal_Settlement_Dec28.xlsx"
        : "Sample_Bank_Cash_Credits_Dec28.csv"
    );
    setFileType(reconciliationType === "digital" ? "xlsx" : "csv");
    setHeaders(sampleHeaders);
    setRawRows(sampleRows);
    setMapping(autoSuggestColumnMapping(sampleHeaders));
    setStep(2);
  };

  const handleImport = () => {
    const selectedAccount = bankAccounts.find((a) => a.id === effectiveBankId);
    const uploadId = `upl_${Date.now()}`;
    const validRows = validatedRows.filter((r) => r.isValid && !r.isDuplicate);
    const dates = validRows
      .map((r) => r.transactionDate)
      .filter(Boolean)
      .sort();

    const upload: BankStatementUpload = {
      id: uploadId,
      bankAccountId: effectiveBankId,
      storeId: selectedAccount?.storeId,
      fileName: fileName || "bank_statement.csv",
      fileType,
      uploadDate: new Date().toISOString(),
      uploadedBy: "Ramesh Kumar (Admin)",
      periodStart: dates[0] ?? "2026-12-21",
      periodEnd: dates[dates.length - 1] ?? "2026-12-28",
      processingStatus:
        stats.invalid > 0 || stats.duplicates > 0 ? "has_warnings" : "imported",
      transactionCount: validRows.length,
      duplicateCount: stats.duplicates,
    };

    const lines: BankStatementLine[] = validRows.map((r, idx) => ({
      id: `bsl_${uploadId}_${idx}`,
      uploadId,
      bankAccountId: effectiveBankId,
      transactionDate: r.transactionDate,
      valueDate: r.transactionDate,
      description: r.description,
      referenceNumber: r.referenceNumber,
      creditAmount: r.creditAmount,
      debitAmount: r.debitAmount,
      runningBalance: r.runningBalance,
      duplicateStatus: "unique",
    }));

    importBankStatement({ upload, lines });
    const autoMatchedCount = runAutoReconciliation(reconciliationType);
    onImported?.({ importedCount: lines.length, autoMatchedCount });
    handleClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      title="Upload & Import Bank Statement"
      maxWidthClass="max-w-3xl"
    >
      {/* Step indicator */}
      <div className="flex items-center gap-2 text-[12px] font-semibold border-b border-light-border dark:border-dark-border pb-3">
        {[
          { num: 1, label: "1. Account & File" },
          { num: 2, label: "2. Map Columns" },
          { num: 3, label: "3. Validate & Import" },
        ].map((s) => (
          <span
            key={s.num}
            className={`px-2.5 py-1 rounded-full ${
              step === s.num
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : step > s.num
                ? "bg-success-tint text-success-ink"
                : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
            }`}
          >
            {s.label}
          </span>
        ))}
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Target Bank Account & Store Mapping
            </label>
            <Select
              value={effectiveBankId}
              onChange={(e) => setSelectedBankId(e.target.value)}
              className="w-full"
            >
              {bankAccounts.map((acc) => {
                const st = storeMap.get(acc.storeId);
                return (
                  <option key={acc.id} value={acc.id}>
                    {st?.code ?? acc.storeId} — {acc.displayName} ({acc.bankName})
                  </option>
                );
              })}
            </Select>
          </div>

          <label className="border-2 border-dashed border-light-border dark:border-dark-border hover:border-light-border-strong dark:hover:border-dark-border-strong rounded-[12px] p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors bg-light-surface dark:bg-dark-surface-container/50">
            <div className="w-11 h-11 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Choose CSV, XLS, or XLSX bank statement
              </p>
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Parsed locally in your browser with automatic column suggestion & duplicate checks
              </p>
            </div>
            <input
              type="file"
              accept=".csv,.xls,.xlsx"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          {parseError ? (
            <div className="rounded-[12px] bg-danger-tint text-danger-ink p-3 text-[12px] font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3 pt-1 border-t border-light-border dark:border-dark-border">
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Testing workflow without a local file?
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleLoadSampleFile}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Load Sample Statement
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div className="rounded-[8px] bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {fileName}
              </p>
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Detected {rawRows.length} rows and {headers.length} columns ({fileType.toUpperCase()})
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
              Change File
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                ["transactionDate", "Transaction Date *"],
                ["description", "Description / Narration *"],
                ["credit", "Credit Amount *"],
                ["debit", "Debit Amount"],
                ["referenceNumber", "Reference / UTR"],
                ["balance", "Running Balance"],
              ] as Array<[keyof StatementColumnMapping, string]>
            ).map(([field, label]) => (
              <div key={field} className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {label}
                </label>
                <Select
                  value={mapping[field]}
                  onChange={(e) =>
                    setMapping((prev) => ({ ...prev, [field]: e.target.value }))
                  }
                >
                  <option value="">— Ignore / None —</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </Select>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button onClick={() => setStep(3)}>Preview & Validate</Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone="success">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {stats.validUnique} Valid Ready
            </StatusBadge>
            <StatusBadge tone={stats.duplicates > 0 ? "warning" : "neutral"}>
              {stats.duplicates} Duplicates Skipped
            </StatusBadge>
            <StatusBadge tone={stats.invalid > 0 ? "danger" : "neutral"}>
              {stats.invalid} Validation Errors
            </StatusBadge>
          </div>

          <div className="border border-light-border dark:border-dark-border rounded-[12px] overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead className="sticky top-0 bg-light-surface dark:bg-dark-surface-container border-b border-light-border dark:border-dark-border">
                <tr>
                  <th className="py-2 px-3 font-semibold">#</th>
                  <th className="py-2 px-3 font-semibold">Date</th>
                  <th className="py-2 px-3 font-semibold">Description</th>
                  <th className="py-2 px-3 font-semibold">Ref / UTR</th>
                  <th className="py-2 px-3 font-semibold text-right">Credit</th>
                  <th className="py-2 px-3 font-semibold">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border">
                {validatedRows.slice(0, 50).map((row) => (
                  <tr key={row.rowIndex}>
                    <td className="py-2 px-3 tabular-nums">{row.rowIndex}</td>
                    <td className="py-2 px-3 tabular-nums whitespace-nowrap">
                      {row.transactionDate || "—"}
                    </td>
                    <td className="py-2 px-3 max-w-[200px] truncate">
                      {row.description || "—"}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      {row.referenceNumber || "—"}
                    </td>
                    <td className="py-2 px-3 text-right font-semibold tabular-nums">
                      {formatINR(row.creditAmount)}
                    </td>
                    <td className="py-2 px-3">
                      {!row.isValid ? (
                        <StatusBadge tone="danger">
                          {row.errors[0]}
                        </StatusBadge>
                      ) : row.isDuplicate ? (
                        <StatusBadge tone="warning">Duplicate</StatusBadge>
                      ) : (
                        <StatusBadge tone="success">Ready</StatusBadge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <Button variant="outline" onClick={() => setStep(2)}>
              Back to Mapping
            </Button>
            <Button
              disabled={stats.validUnique === 0}
              onClick={handleImport}
            >
              Import {stats.validUnique} Lines & Start Reco
            </Button>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
