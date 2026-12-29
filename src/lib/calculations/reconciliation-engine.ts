import * as XLSX from "xlsx";
import { differenceInCalendarDays, isValid, parse, parseISO, format } from "date-fns";
import type {
  BankAccount,
  BankStatementLine,
  CashDepositClaim,
  DigitalCollection,
  ParsedStatementRow,
  PaymentMachine,
  ReconciliationMatch,
  ReconciliationStatus,
  StatementColumnMapping,
  Store,
} from "@/models/admin";

export interface VarianceMetrics {
  variance: number; // reported - credited (positive = shortfall in bank, negative = excess bank credit)
  absoluteVariance: number;
  variancePercent: number;
  direction: "balanced" | "shortfall" | "excess";
}

export function calculateVarianceAndPercent(
  reportedTotal: number,
  creditedTotal: number
): VarianceMetrics {
  const variance = reportedTotal - creditedTotal;
  const absoluteVariance = Math.abs(variance);
  const variancePercent =
    reportedTotal > 0
      ? Number(((absoluteVariance / reportedTotal) * 100).toFixed(2))
      : 0;
  const direction =
    variance === 0 ? "balanced" : variance > 0 ? "shortfall" : "excess";

  return { variance, absoluteVariance, variancePercent, direction };
}

export interface RawParsedSheet {
  headers: string[];
  rows: Record<string, string | number>[];
  fileType: "csv" | "xls" | "xlsx";
}

export async function parseStatementSpreadsheet(
  file: File
): Promise<RawParsedSheet> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const fileType: "csv" | "xls" | "xlsx" =
    ext === "xls" ? "xls" : ext === "xlsx" ? "xlsx" : "csv";

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellDates: false });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) {
    return { headers: [], rows: [], fileType };
  }
  const worksheet = workbook.Sheets[firstSheet];
  const jsonRows = XLSX.utils.sheet_to_json<Record<string, string | number>>(
    worksheet,
    { defval: "" }
  );
  const headers =
    jsonRows.length > 0 ? Object.keys(jsonRows[0]).map((h) => h.trim()) : [];

  return {
    headers,
    rows: jsonRows,
    fileType,
  };
}

export function autoSuggestColumnMapping(
  headers: string[]
): StatementColumnMapping {
  const pick = (patterns: RegExp[]): string => {
    for (const p of patterns) {
      const match = headers.find((h) => p.test(h));
      if (match) return match;
    }
    return headers[0] ?? "";
  };

  return {
    transactionDate: pick([/txn\s*date/i, /trans.*date/i, /value\s*date/i, /date/i]),
    description: pick([/narr/i, /desc/i, /particular/i, /remark/i, /details/i]),
    credit: pick([/credit/i, /deposit/i, /cr\b/i, /amount\s*in/i]),
    debit: pick([/debit/i, /withdraw/i, /dr\b/i, /amount\s*out/i]),
    referenceNumber: pick([/utr/i, /ref/i, /chq/i, /cheque/i, /rrn/i]),
    balance: pick([/bal/i, /closing/i, /running/i]),
  };
}

export function normalizeFlexibleDate(raw: unknown): string | null {
  if (raw instanceof Date && isValid(raw)) {
    const adjusted = new Date(raw.getTime() + 60_000);
    return format(adjusted, "yyyy-MM-dd");
  }
  if (typeof raw === "number" && raw > 20000 && raw < 80000) {
    // Parse Excel serial date via SheetJS SSF to avoid timezone midnight drift
    const parsed = XLSX.SSF.parse_date_code(Math.floor(raw + 0.001));
    if (parsed && parsed.y && parsed.m && parsed.d) {
      const mm = String(parsed.m).padStart(2, "0");
      const dd = String(parsed.d).padStart(2, "0");
      return `${parsed.y}-${mm}-${dd}`;
    }
  }
  const str = String(raw ?? "").trim();
  if (!str) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const parsed = parseISO(str);
    return isValid(parsed) ? str : null;
  }

  const formats = [
    "dd/MM/yyyy",
    "dd-MM-yyyy",
    "d/M/yyyy",
    "d-M-yyyy",
    "dd MMM yyyy",
    "dd-MMM-yyyy",
    "MM/dd/yyyy",
  ];
  for (const fmt of formats) {
    const parsed = parse(str, fmt, new Date());
    if (isValid(parsed)) {
      return format(parsed, "yyyy-MM-dd");
    }
  }
  return null;
}

export function parseNumericCell(raw: unknown): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : NaN;
  const cleaned = String(raw ?? "")
    .replace(/[₹,\s]/g, "")
    .trim();
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

export function buildStatementSignature(line: {
  bankAccountId: string;
  transactionDate: string;
  creditAmount: number;
  debitAmount: number;
  referenceNumber: string;
}): string {
  return [
    line.bankAccountId,
    line.transactionDate,
    line.creditAmount.toFixed(2),
    line.debitAmount.toFixed(2),
    line.referenceNumber.trim().toUpperCase(),
  ].join("|");
}

export function validateAndNormalizeStatementRows(
  rawRows: Record<string, string | number>[],
  mapping: StatementColumnMapping,
  bankAccountId: string,
  existingLines: BankStatementLine[]
): ParsedStatementRow[] {
  const existingSignatures = new Set(
    existingLines.map((l) => buildStatementSignature(l))
  );
  const seenInUpload = new Set<string>();

  return rawRows.map((row, idx) => {
    const errors: string[] = [];
    const normalizedDate = normalizeFlexibleDate(row[mapping.transactionDate]);
    if (!normalizedDate) {
      errors.push("Missing or invalid transaction date");
    }

    const description = String(row[mapping.description] ?? "").trim();
    if (!description) {
      errors.push("Missing description/narration");
    }

    const creditAmount = parseNumericCell(row[mapping.credit]);
    const debitAmount = parseNumericCell(row[mapping.debit]);
    const runningBalance = parseNumericCell(row[mapping.balance]);
    const referenceNumber = String(row[mapping.referenceNumber] ?? "").trim();

    if (Number.isNaN(creditAmount) || creditAmount < 0) {
      errors.push("Invalid credit amount");
    }
    if (Number.isNaN(debitAmount) || debitAmount < 0) {
      errors.push("Invalid debit amount");
    }
    if (creditAmount === 0 && debitAmount === 0) {
      errors.push("Both credit and debit are zero");
    }

    const safeCredit = Number.isNaN(creditAmount) ? 0 : creditAmount;
    const safeDebit = Number.isNaN(debitAmount) ? 0 : debitAmount;
    const safeBalance = Number.isNaN(runningBalance) ? 0 : runningBalance;
    const sig = buildStatementSignature({
      bankAccountId,
      transactionDate: normalizedDate ?? "",
      creditAmount: safeCredit,
      debitAmount: safeDebit,
      referenceNumber,
    });

    let isDuplicate = false;
    let duplicateReason: string | undefined;

    if (normalizedDate && existingSignatures.has(sig)) {
      isDuplicate = true;
      duplicateReason = "Matches already imported bank statement line";
    } else if (normalizedDate && seenInUpload.has(sig)) {
      isDuplicate = true;
      duplicateReason = "Duplicate row inside uploaded file";
    }

    if (normalizedDate) {
      seenInUpload.add(sig);
    }

    return {
      rowIndex: idx + 1,
      transactionDate: normalizedDate ?? "",
      description,
      creditAmount: safeCredit,
      debitAmount: safeDebit,
      referenceNumber,
      runningBalance: safeBalance,
      isValid: errors.length === 0,
      errors,
      isDuplicate,
      duplicateReason,
    };
  });
}

export interface DigitalRecoRow {
  rowKey: string;
  date: string;
  storeId: string;
  storeCode: string;
  machineAmounts: Record<string, number>;
  recordIds: string[];
  totalDigital: number;
  creditedInBank: number;
  variance: number;
  variancePercent: number;
  status: ReconciliationStatus;
  matchIds: string[];
  matchedLineIds: string[];
}

export function resolveCollectionGroupStatus(args: {
  totalReported: number;
  creditedInBank: number;
  hasProbableMatch: boolean;
  hasConfirmedMatch: boolean;
  latestExpectedDate: string;
  referenceDate: string;
}): ReconciliationStatus {
  const {
    totalReported,
    creditedInBank,
    hasProbableMatch,
    hasConfirmedMatch,
    latestExpectedDate,
    referenceDate,
  } = args;

  if (creditedInBank < totalReported && latestExpectedDate > referenceDate) {
    return "pending_settlement";
  }

  if (creditedInBank === 0) {
    return hasProbableMatch ? "probable_match" : "unmatched";
  }

  if (hasProbableMatch && !hasConfirmedMatch) {
    return "probable_match";
  }

  if (creditedInBank > 0 && creditedInBank < totalReported) {
    // Distinguish genuine partial settlement vs small MDR/shortfall
    return hasConfirmedMatch && creditedInBank < totalReported * 0.96
      ? "partially_matched"
      : creditedInBank === totalReported
      ? "matched"
      : "needs_review";
  }

  if (creditedInBank === totalReported) {
    return hasProbableMatch ? "probable_match" : "matched";
  }

  return "needs_review";
}

export function computeDigitalRecoTableRows(params: {
  collections: DigitalCollection[];
  matches: ReconciliationMatch[];
  stores: Store[];
  machines?: PaymentMachine[];
  dateFrom: string;
  dateTo: string;
  selectedStoreIds: string[];
  bankAccountFilterId?: string;
  referenceDate: string;
}): DigitalRecoRow[] {
  const {
    collections,
    matches,
    stores,
    machines = [],
    dateFrom,
    dateTo,
    selectedStoreIds,
    bankAccountFilterId,
    referenceDate,
  } = params;

  const storeMap = new Map(stores.map((s) => [s.id, s]));
  const machineBankMap = new Map(
    machines.map((m) => [m.id, m.bankAccountId])
  );
  const activeMatchesByRecord = new Map<string, ReconciliationMatch[]>();
  for (const m of matches) {
    if (m.reconciliationType !== "digital" || m.matchStatus === "rejected") {
      continue;
    }
    const existing = activeMatchesByRecord.get(m.reportedRecordId) ?? [];
    existing.push(m);
    activeMatchesByRecord.set(m.reportedRecordId, existing);
  }

  const groups = new Map<string, DigitalCollection[]>();
  for (const c of collections) {
    if (c.collectionDate < dateFrom || c.collectionDate > dateTo) continue;
    if (
      selectedStoreIds.length > 0 &&
      !selectedStoreIds.includes(c.storeId)
    ) {
      continue;
    }
    if (
      bankAccountFilterId &&
      machineBankMap.get(c.paymentMachineId) !== bankAccountFilterId
    ) {
      continue;
    }
    const key = `${c.collectionDate}__${c.storeId}`;
    const arr = groups.get(key) ?? [];
    arr.push(c);
    groups.set(key, arr);
  }

  const rows: DigitalRecoRow[] = [];
  for (const [key, items] of groups.entries()) {
    const storeId = items[0].storeId;
    const date = items[0].collectionDate;
    const store = storeMap.get(storeId);
    const machineAmounts: Record<string, number> = {};
    let totalDigital = 0;
    let creditedInBank = 0;
    let hasProbableMatch = false;
    let hasConfirmedMatch = false;
    let latestExpectedDate = date;
    const matchIds: string[] = [];
    const matchedLineIds: string[] = [];

    for (const item of items) {
      machineAmounts[item.paymentMachineId] =
        (machineAmounts[item.paymentMachineId] ?? 0) + item.reportedAmount;
      totalDigital += item.reportedAmount;
      if (item.expectedSettlementDate > latestExpectedDate) {
        latestExpectedDate = item.expectedSettlementDate;
      }

      const recMatches = activeMatchesByRecord.get(item.id) ?? [];
      for (const m of recMatches) {
        matchIds.push(m.id);
        matchedLineIds.push(m.bankStatementLineId);
        if (m.matchStatus === "confirmed") {
          hasConfirmedMatch = true;
          creditedInBank += m.matchedAmount;
        } else if (m.matchStatus === "probable") {
          hasProbableMatch = true;
          creditedInBank += m.matchedAmount;
        }
      }
    }

    const { variance, variancePercent } = calculateVarianceAndPercent(
      totalDigital,
      creditedInBank
    );

    const status = resolveCollectionGroupStatus({
      totalReported: totalDigital,
      creditedInBank,
      hasProbableMatch,
      hasConfirmedMatch,
      latestExpectedDate,
      referenceDate,
    });

    rows.push({
      rowKey: key,
      date,
      storeId,
      storeCode: store?.code ?? storeId,
      machineAmounts,
      recordIds: items.map((i) => i.id),
      totalDigital,
      creditedInBank,
      variance,
      variancePercent,
      status,
      matchIds: Array.from(new Set(matchIds)),
      matchedLineIds: Array.from(new Set(matchedLineIds)),
    });
  }

  return rows.sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date);
    return dateCmp !== 0 ? dateCmp : a.storeCode.localeCompare(b.storeCode);
  });
}

export interface CashDepositRecoRow {
  rowKey: string;
  date: string;
  storeId: string;
  storeCode: string;
  accountAmounts: Record<string, number>;
  claimIds: string[];
  totalCash: number;
  creditedInBank: number;
  variance: number;
  variancePercent: number;
  status: ReconciliationStatus;
  missingEvidenceCount: number;
  matchIds: string[];
  matchedLineIds: string[];
}

export function computeCashDepositRecoTableRows(params: {
  claims: CashDepositClaim[];
  matches: ReconciliationMatch[];
  stores: Store[];
  dateFrom: string;
  dateTo: string;
  selectedStoreIds: string[];
  bankAccountFilterId?: string;
  referenceDate: string;
}): CashDepositRecoRow[] {
  const {
    claims,
    matches,
    stores,
    dateFrom,
    dateTo,
    selectedStoreIds,
    bankAccountFilterId,
    referenceDate,
  } = params;

  const storeMap = new Map(stores.map((s) => [s.id, s]));
  const activeMatchesByClaim = new Map<string, ReconciliationMatch[]>();
  for (const m of matches) {
    if (
      m.reconciliationType !== "cash_deposit" ||
      m.matchStatus === "rejected"
    ) {
      continue;
    }
    const existing = activeMatchesByClaim.get(m.reportedRecordId) ?? [];
    existing.push(m);
    activeMatchesByClaim.set(m.reportedRecordId, existing);
  }

  const groups = new Map<string, CashDepositClaim[]>();
  for (const c of claims) {
    if (c.depositDate < dateFrom || c.depositDate > dateTo) continue;
    if (
      selectedStoreIds.length > 0 &&
      !selectedStoreIds.includes(c.storeId)
    ) {
      continue;
    }
    if (bankAccountFilterId && c.bankAccountId !== bankAccountFilterId) {
      continue;
    }
    const key = `${c.depositDate}__${c.storeId}`;
    const arr = groups.get(key) ?? [];
    arr.push(c);
    groups.set(key, arr);
  }

  const rows: CashDepositRecoRow[] = [];
  for (const [key, items] of groups.entries()) {
    const storeId = items[0].storeId;
    const date = items[0].depositDate;
    const store = storeMap.get(storeId);
    const accountAmounts: Record<string, number> = {};
    let totalCash = 0;
    let creditedInBank = 0;
    let hasProbableMatch = false;
    let hasConfirmedMatch = false;
    let missingEvidenceCount = 0;
    const matchIds: string[] = [];
    const matchedLineIds: string[] = [];

    for (const item of items) {
      accountAmounts[item.bankAccountId] =
        (accountAmounts[item.bankAccountId] ?? 0) + item.claimedAmount;
      totalCash += item.claimedAmount;
      if (!item.depositReference && !item.depositSlip) {
        missingEvidenceCount += 1;
      }

      const recMatches = activeMatchesByClaim.get(item.id) ?? [];
      for (const m of recMatches) {
        matchIds.push(m.id);
        matchedLineIds.push(m.bankStatementLineId);
        if (m.matchStatus === "confirmed") {
          hasConfirmedMatch = true;
          creditedInBank += m.matchedAmount;
        } else if (m.matchStatus === "probable") {
          hasProbableMatch = true;
          creditedInBank += m.matchedAmount;
        }
      }
    }

    const { variance, variancePercent } = calculateVarianceAndPercent(
      totalCash,
      creditedInBank
    );

    const status = resolveCollectionGroupStatus({
      totalReported: totalCash,
      creditedInBank,
      hasProbableMatch,
      hasConfirmedMatch,
      latestExpectedDate: date,
      referenceDate,
    });

    rows.push({
      rowKey: key,
      date,
      storeId,
      storeCode: store?.code ?? storeId,
      accountAmounts,
      claimIds: items.map((i) => i.id),
      totalCash,
      creditedInBank,
      variance,
      variancePercent,
      status,
      missingEvidenceCount,
      matchIds: Array.from(new Set(matchIds)),
      matchedLineIds: Array.from(new Set(matchedLineIds)),
    });
  }

  return rows.sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date);
    return dateCmp !== 0 ? dateCmp : a.storeCode.localeCompare(b.storeCode);
  });
}

export function getDynamicColumnsForSelection<
  T extends { id: string; storeId: string }
>(items: T[], selectedStoreIds: string[]): T[] {
  if (selectedStoreIds.length === 0) return items;
  return items.filter((item) => selectedStoreIds.includes(item.storeId));
}

export function runAutoMatchingEngine(params: {
  reconciliationType: "digital" | "cash_deposit";
  collections: DigitalCollection[];
  claims: CashDepositClaim[];
  machines: PaymentMachine[];
  bankAccounts: BankAccount[];
  bankLines: BankStatementLine[];
  existingMatches: ReconciliationMatch[];
  settlementWindowDays?: number;
}): ReconciliationMatch[] {
  const {
    reconciliationType,
    collections,
    claims,
    machines,
    bankLines,
    existingMatches,
    settlementWindowDays = 2,
  } = params;

  const machineMap = new Map(machines.map((m) => [m.id, m]));
  const allocatedRecordIds = new Set(
    existingMatches
      .filter(
        (m) =>
          m.reconciliationType === reconciliationType &&
          m.matchStatus !== "rejected"
      )
      .map((m) => m.reportedRecordId)
  );
  const allocatedLineAmounts = new Map<string, number>();
  for (const m of existingMatches) {
    if (m.matchStatus === "rejected") continue;
    allocatedLineAmounts.set(
      m.bankStatementLineId,
      (allocatedLineAmounts.get(m.bankStatementLineId) ?? 0) + m.matchedAmount
    );
  }

  const availableLines = bankLines.filter((line) => {
    if (line.creditAmount <= 0 || line.duplicateStatus === "duplicate_skipped") {
      return false;
    }
    const used = allocatedLineAmounts.get(line.id) ?? 0;
    return line.creditAmount - used > 0;
  });

  const sourceRecords =
    reconciliationType === "digital"
      ? collections
          .filter((c) => !allocatedRecordIds.has(c.id))
          .map((c) => ({
            id: c.id,
            storeId: c.storeId,
            date: c.collectionDate,
            amount: c.reportedAmount,
            reference: c.settlementReference,
            bankAccountId: machineMap.get(c.paymentMachineId)?.bankAccountId ?? "",
          }))
      : claims
          .filter((c) => !allocatedRecordIds.has(c.id))
          .map((c) => ({
            id: c.id,
            storeId: c.storeId,
            date: c.depositDate,
            amount: c.claimedAmount,
            reference: c.depositReference,
            bankAccountId: c.bankAccountId,
          }));

  const newMatches: ReconciliationMatch[] = [];
  const usedLineInPass = new Set<string>();
  const usedRecordInPass = new Set<string>();
  const batchId = `auto_${Date.now()}`;

  // Pass 1: Reference/UTR or Exact Amount + Date window
  for (const rec of sourceRecords) {
    const recDate = parseISO(rec.date);
    if (!isValid(recDate)) continue;

    // 1a. Reference match
    if (rec.reference) {
      const refUpper = rec.reference.toUpperCase();
      const refMatch = availableLines.find((line) => {
        if (usedLineInPass.has(line.id)) return false;
        const hay = `${line.referenceNumber} ${line.description}`.toUpperCase();
        return hay.includes(refUpper);
      });
      if (refMatch) {
        const remainingCredit =
          refMatch.creditAmount - (allocatedLineAmounts.get(refMatch.id) ?? 0);
        const matchedAmount = Math.min(rec.amount, remainingCredit);
        const variance = rec.amount - matchedAmount;
        const isExact = variance === 0;
        usedLineInPass.add(refMatch.id);
        usedRecordInPass.add(rec.id);
        newMatches.push({
          id: `m_auto_${rec.id}_${refMatch.id}`,
          reconciliationType,
          batchId,
          storeId: rec.storeId,
          reportedRecordId: rec.id,
          bankStatementLineId: refMatch.id,
          matchedAmount,
          matchMethod: isExact ? "exact" : "probable_utr",
          matchStatus: isExact ? "confirmed" : "probable",
          confidenceScore: isExact ? 100 : 90,
          variance,
          reason: isExact
            ? "Exact reference & amount match"
            : `Matched reference with variance ₹${Math.abs(variance)}`,
        });
        continue;
      }
    }

    // 1b. Exact amount + bank account + within settlement window
    const amtCandidates = availableLines.filter((line) => {
      if (usedLineInPass.has(line.id)) return false;
      const lineDate = parseISO(line.transactionDate);
      if (!isValid(lineDate)) return false;
      const diffDays = differenceInCalendarDays(lineDate, recDate);
      const remainingCredit =
        line.creditAmount - (allocatedLineAmounts.get(line.id) ?? 0);
      return (
        remainingCredit === rec.amount &&
        diffDays >= 0 &&
        diffDays <= settlementWindowDays &&
        (!rec.bankAccountId || line.bankAccountId === rec.bankAccountId)
      );
    });

    if (amtCandidates.length === 1) {
      const target = amtCandidates[0];
      usedLineInPass.add(target.id);
      usedRecordInPass.add(rec.id);
      newMatches.push({
        id: `m_auto_${rec.id}_${target.id}`,
        reconciliationType,
        batchId,
        storeId: rec.storeId,
        reportedRecordId: rec.id,
        bankStatementLineId: target.id,
        matchedAmount: rec.amount,
        matchMethod: "batched_date_window",
        matchStatus: "probable", // never silently confirm without UTR!
        confidenceScore: 84,
        variance: 0,
        reason: `Unambiguous amount match within ${settlementWindowDays}-day settlement window (review to confirm)`,
      });
    }
  }

  // Pass 2: Many-to-one batched credits (pairs of unallocated records from same store & date matching one bank line)
  const remainingRecords = sourceRecords.filter(
    (r) => !usedRecordInPass.has(r.id)
  );
  for (const line of availableLines) {
    if (usedLineInPass.has(line.id)) continue;
    const remainingCredit =
      line.creditAmount - (allocatedLineAmounts.get(line.id) ?? 0);
    const lineDate = parseISO(line.transactionDate);
    if (!isValid(lineDate)) continue;

    // Group remaining records by store+date
    const byStoreDate = new Map<string, typeof remainingRecords>();
    for (const r of remainingRecords) {
      if (usedRecordInPass.has(r.id)) continue;
      const rDate = parseISO(r.date);
      if (!isValid(rDate)) continue;
      const diffDays = differenceInCalendarDays(lineDate, rDate);
      if (diffDays < 0 || diffDays > settlementWindowDays) continue;
      const k = `${r.storeId}__${r.date}`;
      const list = byStoreDate.get(k) ?? [];
      list.push(r);
      byStoreDate.set(k, list);
    }

    for (const group of byStoreDate.values()) {
      let matchedPair: [typeof group[0], typeof group[0]] | null = null;
      for (let i = 0; i < group.length && !matchedPair; i++) {
        for (let j = i + 1; j < group.length; j++) {
          if (group[i].amount + group[j].amount === remainingCredit) {
            matchedPair = [group[i], group[j]];
            break;
          }
        }
      }
      if (matchedPair) {
        usedLineInPass.add(line.id);
        matchedPair.forEach((rec) => {
          usedRecordInPass.add(rec.id);
          newMatches.push({
            id: `m_auto_batch_${rec.id}_${line.id}`,
            reconciliationType,
            batchId,
            storeId: rec.storeId,
            reportedRecordId: rec.id,
            bankStatementLineId: line.id,
            matchedAmount: rec.amount,
            matchMethod: "batched_date_window",
            matchStatus: "probable",
            confidenceScore: 82,
            variance: 0,
            reason: `Probable batched settlement combining 2 records to ₹${remainingCredit}`,
          });
        });
        break;
      }
    }
  }

  return newMatches;
}
