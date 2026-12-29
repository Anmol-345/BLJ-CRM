import * as XLSX from "xlsx";
import type {
  BusyEntryCategory,
  BusyExportRow,
  BusyLedgerMapping,
  CashDepositClaim,
  DailyCashRecord,
  DigitalCollection,
  ReconciliationMatch,
  ReconciliationStatus,
  Store,
} from "@/models/admin";
import { downloadCsv } from "@/lib/utils";

export const BUSY_EXPORT_HEADERS = [
  "VCH/BILL_DATE",
  "VCH/BILL_NO",
  "ACC_NAME",
  "AMOUNT_DR",
  "AMOUNT_CR",
  "SHORT_NARRATION",
] as const;

export interface BusyExportValidationResult {
  isValid: boolean;
  totalRows: number;
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
  errors: string[];
  warnings: string[];
}

function formatBusyDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}-${m}-${y}`;
}

export function buildBusyExportPreviewRows(params: {
  stores: Store[];
  dailyRecords: DailyCashRecord[];
  digitalCollections: DigitalCollection[];
  cashDepositClaims: CashDepositClaim[];
  matches: ReconciliationMatch[];
  mappings: BusyLedgerMapping[];
  dateFrom: string;
  dateTo: string;
  selectedStoreIds: string[];
  categories: BusyEntryCategory[];
  includePending: boolean;
}): BusyExportRow[] {
  const {
    stores,
    dailyRecords,
    digitalCollections,
    cashDepositClaims,
    matches,
    mappings,
    dateFrom,
    dateTo,
    selectedStoreIds,
    categories,
    includePending,
  } = params;

  const storeMap = new Map(stores.map((s) => [s.id, s]));
  const mappingMap = new Map(mappings.map((m) => [m.category, m]));
  const matchesByRecord = new Map<string, ReconciliationMatch[]>();
  for (const m of matches) {
    if (m.matchStatus === "rejected") continue;
    const arr = matchesByRecord.get(m.reportedRecordId) ?? [];
    arr.push(m);
    matchesByRecord.set(m.reportedRecordId, arr);
  }

  const rows: BusyExportRow[] = [];
  let seq = 1001;

  const pushDoubleEntry = (args: {
    isoDate: string;
    storeId: string;
    category: BusyEntryCategory;
    amount: number;
    narration: string;
    status: ReconciliationStatus;
  }) => {
    const mapping = mappingMap.get(args.category);
    if (!mapping || !mapping.enabled || args.amount <= 0) return;
    if (!categories.includes(args.category)) return;
    const storeCode = storeMap.get(args.storeId)?.code ?? args.storeId;
    const vchDate = formatBusyDate(args.isoDate);
    const vchNo = `${mapping.voucherPrefix}/${storeCode}/${seq++}`;

    // Double entry pair ensures AMOUNT_DR === AMOUNT_CR at all times
    const debitAcc = mapping.debitLedger.trim()
      ? `${mapping.debitLedger.trim()} (${storeCode})`
      : "";
    const creditAcc = mapping.creditLedger.trim()
      ? `${mapping.creditLedger.trim()} (${storeCode})`
      : "";

    rows.push({
      "VCH/BILL_DATE": vchDate,
      "VCH/BILL_NO": vchNo,
      ACC_NAME: debitAcc,
      AMOUNT_DR: args.amount,
      AMOUNT_CR: 0,
      SHORT_NARRATION: args.narration,
      meta: {
        id: `${vchNo}_DR`,
        storeId: args.storeId,
        storeCode,
        category: args.category,
        reconciliationStatus: args.status,
        voucherGroup: vchNo,
      },
    });
    rows.push({
      "VCH/BILL_DATE": vchDate,
      "VCH/BILL_NO": vchNo,
      ACC_NAME: creditAcc,
      AMOUNT_DR: 0,
      AMOUNT_CR: args.amount,
      SHORT_NARRATION: args.narration,
      meta: {
        id: `${vchNo}_CR`,
        storeId: args.storeId,
        storeCode,
        category: args.category,
        reconciliationStatus: args.status,
        voucherGroup: vchNo,
      },
    });
  };

  // 1. Digital Settlements
  if (categories.includes("digital_settlement")) {
    for (const col of digitalCollections) {
      if (col.collectionDate < dateFrom || col.collectionDate > dateTo) continue;
      if (
        selectedStoreIds.length > 0 &&
        !selectedStoreIds.includes(col.storeId)
      ) {
        continue;
      }
      const recMatches = matchesByRecord.get(col.id) ?? [];
      const isConfirmed = recMatches.some((m) => m.matchStatus === "confirmed");
      const status: ReconciliationStatus = isConfirmed
        ? "matched"
        : recMatches.length > 0
        ? "probable_match"
        : "pending_settlement";
      if (!isConfirmed && !includePending) continue;

      const amt = isConfirmed
        ? recMatches.reduce((s, m) => s + m.matchedAmount, 0)
        : col.reportedAmount;
      pushDoubleEntry({
        isoDate: col.collectionDate,
        storeId: col.storeId,
        category: "digital_settlement",
        amount: amt,
        narration: `Digital settlement Ref ${col.settlementReference}`,
        status,
      });
    }
  }

  // 2. Cash Deposits
  if (categories.includes("cash_deposit")) {
    for (const claim of cashDepositClaims) {
      if (claim.depositDate < dateFrom || claim.depositDate > dateTo) continue;
      if (
        selectedStoreIds.length > 0 &&
        !selectedStoreIds.includes(claim.storeId)
      ) {
        continue;
      }
      const recMatches = matchesByRecord.get(claim.id) ?? [];
      const isConfirmed = recMatches.some((m) => m.matchStatus === "confirmed");
      const status: ReconciliationStatus = isConfirmed
        ? "matched"
        : "pending_settlement";
      if (!isConfirmed && !includePending) continue;

      const amt = isConfirmed
        ? recMatches.reduce((s, m) => s + m.matchedAmount, 0)
        : claim.claimedAmount;
      pushDoubleEntry({
        isoDate: claim.depositDate,
        storeId: claim.storeId,
        category: "cash_deposit",
        amount: amt,
        narration: `Cash deposit ${claim.depositReference || "No UTR"}`,
        status,
      });
    }
  }

  // 3. Petty Cash & WD Transfers from Daily Cash Records
  for (const rec of dailyRecords) {
    if (rec.businessDate < dateFrom || rec.businessDate > dateTo) continue;
    if (
      selectedStoreIds.length > 0 &&
      !selectedStoreIds.includes(rec.storeId)
    ) {
      continue;
    }

    if (categories.includes("petty_cash") && rec.pettyExpenses > 0) {
      pushDoubleEntry({
        isoDate: rec.businessDate,
        storeId: rec.storeId,
        category: "petty_cash",
        amount: rec.pettyExpenses,
        narration: `Store petty cash expense ${rec.businessDate}`,
        status: "matched",
      });
    }

    if (categories.includes("wd_transfer") && rec.wdOutflows > 0) {
      pushDoubleEntry({
        isoDate: rec.businessDate,
        storeId: rec.storeId,
        category: "wd_transfer",
        amount: rec.wdOutflows,
        narration: rec.notes || `WD transfer ${rec.businessDate}`,
        status: "matched",
      });
    }
  }

  return rows;
}

export function validateBusyExportRows(
  rows: BusyExportRow[]
): BusyExportValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let totalDebit = 0;
  let totalCredit = 0;
  let pendingCount = 0;

  rows.forEach((row, index) => {
    totalDebit += row.AMOUNT_DR;
    totalCredit += row.AMOUNT_CR;

    if (!row["VCH/BILL_DATE"]) {
      errors.push(`Row ${index + 1}: Missing VCH/BILL_DATE`);
    }
    if (!row["VCH/BILL_NO"]) {
      errors.push(`Row ${index + 1}: Missing VCH/BILL_NO`);
    }
    if (!row.ACC_NAME.trim()) {
      errors.push(`Row ${index + 1}: Missing ACC_NAME`);
    }
    if (row.AMOUNT_DR < 0 || row.AMOUNT_CR < 0) {
      errors.push(`Row ${index + 1}: Negative debit/credit amount not allowed`);
    }
    if (!row.SHORT_NARRATION.trim()) {
      warnings.push(`Row ${index + 1}: Empty SHORT_NARRATION`);
    }
    if (row.meta.reconciliationStatus !== "matched") {
      pendingCount += 1;
    }
  });

  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;
  if (!isBalanced) {
    errors.push(
      `Unbalanced accounting batch: Debit ₹${totalDebit} != Credit ₹${totalCredit}`
    );
  }
  if (pendingCount > 0) {
    warnings.push(
      `${pendingCount} unverified/pending voucher lines included via override toggle`
    );
  }

  return {
    isValid: errors.length === 0 && rows.length > 0 && isBalanced,
    totalRows: rows.length,
    totalDebit,
    totalCredit,
    isBalanced,
    errors,
    warnings,
  };
}

export function serializeBusyCsvRows(rows: BusyExportRow[]): (string | number)[][] {
  return [
    [...BUSY_EXPORT_HEADERS],
    ...rows.map((r) => [
      r["VCH/BILL_DATE"],
      r["VCH/BILL_NO"],
      r.ACC_NAME,
      r.AMOUNT_DR,
      r.AMOUNT_CR,
      r.SHORT_NARRATION,
    ]),
  ];
}

export function exportBusyFile(
  rows: BusyExportRow[],
  format: "csv" | "xlsx",
  filenameBase: string
) {
  const validation = validateBusyExportRows(rows);
  if (!validation.isBalanced) {
    throw new Error("Cannot export unbalanced accounting entries.");
  }

  if (format === "csv") {
    downloadCsv(`${filenameBase}.csv`, serializeBusyCsvRows(rows));
    return;
  }

  const sheetData = serializeBusyCsvRows(rows);
  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Busy Export");
  XLSX.writeFile(wb, `${filenameBase}.xlsx`);
}
