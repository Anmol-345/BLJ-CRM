import type {
  BankStatementLine,
  CashCalculationConfig,
  CashDepositClaim,
  DailyCashRecord,
  DigitalCollection,
  LeakageException,
  LeakageThresholdConfig,
  ReconciliationMatch,
  Store,
} from "@/models/admin";
import { calculateExpectedClosingCash } from "./admin-cash";

export function detectLeakageExceptions(params: {
  stores: Store[];
  dailyRecords: DailyCashRecord[];
  digitalCollections: DigitalCollection[];
  cashDepositClaims: CashDepositClaim[];
  bankLines: BankStatementLine[];
  matches: ReconciliationMatch[];
  thresholds: LeakageThresholdConfig;
  cashConfig: CashCalculationConfig;
  expectedDates: string[];
  referenceDate: string;
}): LeakageException[] {
  const {
    stores,
    dailyRecords,
    digitalCollections,
    cashDepositClaims,
    bankLines,
    matches,
    thresholds,
    cashConfig,
    expectedDates,
    referenceDate,
  } = params;

  const storeMap = new Map(stores.map((s) => [s.id, s]));
  const exceptions: LeakageException[] = [];

  // Index matches by reportedRecordId and bankStatementLineId
  const matchesByRecord = new Map<string, ReconciliationMatch[]>();
  const matchedLineIds = new Set<string>();
  for (const m of matches) {
    if (m.matchStatus === "rejected") continue;
    const arr = matchesByRecord.get(m.reportedRecordId) ?? [];
    arr.push(m);
    matchesByRecord.set(m.reportedRecordId, arr);
    matchedLineIds.add(m.bankStatementLineId);
  }

  // 1. Daily Cash Records: Repeated shortages, large cash variance, high petty cash, unusual WD, missing days
  const shortagesByStore = new Map<string, number>();
  const recordsByStore = new Map<string, DailyCashRecord[]>();

  for (const r of dailyRecords) {
    const arr = recordsByStore.get(r.storeId) ?? [];
    arr.push(r);
    recordsByStore.set(r.storeId, arr);

    const store = storeMap.get(r.storeId);
    const code = store?.code ?? r.storeId;
    const expected = calculateExpectedClosingCash(r, cashConfig);
    const diff = r.reportedClosingCash - expected;

    if (Math.abs(diff) > thresholds.cashVarianceThreshold) {
      if (diff < 0) {
        shortagesByStore.set(r.storeId, (shortagesByStore.get(r.storeId) ?? 0) + 1);
      }
      exceptions.push({
        id: `exc_cash_${r.id}`,
        storeId: r.storeId,
        storeCode: code,
        category: "repeated_cash_shortage",
        label: "Cash Variance",
        severity: Math.abs(diff) >= 2500 ? "high" : "warning",
        title: `${code} closing cash variance (${diff < 0 ? "shortage" : "excess"})`,
        description: `Reported closing cash differed by ₹${Math.abs(diff).toLocaleString("en-IN")} on ${r.businessDate}.`,
        amount: Math.abs(diff),
        date: r.businessDate,
        relatedRecordId: r.id,
        status: "open",
      });
    }

    if (r.pettyExpenses >= thresholds.highPettyCashThreshold) {
      exceptions.push({
        id: `exc_petty_${r.id}`,
        storeId: r.storeId,
        storeCode: code,
        category: "high_petty_cash",
        label: "Unusual Activity",
        severity: "warning",
        title: `${code} high petty cash expense`,
        description: `Petty cash expense of ₹${r.pettyExpenses.toLocaleString("en-IN")} exceeded ₹${thresholds.highPettyCashThreshold.toLocaleString("en-IN")} threshold.`,
        amount: r.pettyExpenses,
        date: r.businessDate,
        relatedRecordId: r.id,
        status: "open",
      });
    }

    if (r.wdOutflows >= thresholds.largeWdTransferThreshold) {
      const missingRef =
        !r.notes || r.notes.toLowerCase().includes("without reference");
      if (missingRef) {
        exceptions.push({
          id: `exc_wd_${r.id}`,
          storeId: r.storeId,
          storeCode: code,
          category: "unusual_wd_transfer",
          label: "Requires Investigation",
          severity: "high",
          title: `${code} WD transfer without reference`,
          description: `WD transfer of ₹${r.wdOutflows.toLocaleString("en-IN")} logged without chest transfer reference.`,
          amount: r.wdOutflows,
          date: r.businessDate,
          relatedRecordId: r.id,
          status: "open",
        });
      }
    }
  }

  for (const [storeId, count] of shortagesByStore.entries()) {
    if (count >= thresholds.repeatedShortageCount) {
      const store = storeMap.get(storeId);
      const code = store?.code ?? storeId;
      exceptions.push({
        id: `exc_repeat_short_${storeId}`,
        storeId,
        storeCode: code,
        category: "repeated_cash_shortage",
        label: "Requires Investigation",
        severity: "critical",
        title: `${code} repeated cash shortages (${count} days)`,
        description: `${count} business days showed cash shortages above threshold in the active window.`,
        date: referenceDate,
        status: "open",
      });
    }
  }

  // Missing daily store records
  for (const store of stores) {
    const storeRecs = recordsByStore.get(store.id) ?? [];
    const presentDates = new Set(storeRecs.map((r) => r.businessDate));
    const missing = expectedDates.filter((d) => !presentDates.has(d));
    if (missing.length > 0) {
      exceptions.push({
        id: `exc_missing_${store.id}_${missing[0]}`,
        storeId: store.id,
        storeCode: store.code,
        category: "missing_daily_record",
        label: "Missing Verification",
        severity: "warning",
        title: `${store.code} missing daily cash entry`,
        description: `Daily cash register not submitted for ${missing.join(", ")}.`,
        date: missing[missing.length - 1],
        status: "open",
      });
    }
  }

  // 2. Digital collections: missing settlements PAST expected window
  for (const col of digitalCollections) {
    const recMatches = matchesByRecord.get(col.id) ?? [];
    const credited = recMatches.reduce((sum, m) => sum + m.matchedAmount, 0);
    if (credited === 0 && col.expectedSettlementDate < referenceDate) {
      const store = storeMap.get(col.storeId);
      exceptions.push({
        id: `exc_dig_${col.id}`,
        storeId: col.storeId,
        storeCode: store?.code ?? col.storeId,
        category: "missing_digital_settlement",
        label: "Requires Investigation",
        severity: "high",
        title: `${store?.code ?? col.storeId} overdue digital settlement`,
        description: `Collection ₹${col.reportedAmount.toLocaleString("en-IN")} (${col.collectionDate}) past expected T+ settlement date ${col.expectedSettlementDate}.`,
        amount: col.reportedAmount,
        date: col.collectionDate,
        relatedRecordId: col.id,
        status: "open",
      });
    }
  }

  // 3. Cash deposits: missing evidence, duplicate claims, short deposit variance
  const seenUtrMap = new Map<string, CashDepositClaim>();
  for (const claim of cashDepositClaims) {
    const store = storeMap.get(claim.storeId);
    const code = store?.code ?? claim.storeId;

    if (!claim.depositReference && !claim.depositSlip) {
      exceptions.push({
        id: `exc_ev_${claim.id}`,
        storeId: claim.storeId,
        storeCode: code,
        category: "missing_deposit_evidence",
        label: "Missing Verification",
        severity: "warning",
        title: `${code} deposit claim missing UTR & slip`,
        description: `Cash deposit claim of ₹${claim.claimedAmount.toLocaleString("en-IN")} on ${claim.depositDate} lacks UTR and deposit slip.`,
        amount: claim.claimedAmount,
        date: claim.depositDate,
        relatedRecordId: claim.id,
        status: "open",
      });
    }

    if (claim.depositReference) {
      const utrKey = `${claim.storeId}__${claim.depositReference.toUpperCase()}`;
      if (seenUtrMap.has(utrKey)) {
        exceptions.push({
          id: `exc_dup_${claim.id}`,
          storeId: claim.storeId,
          storeCode: code,
          category: "duplicate_deposit_claim",
          label: "Requires Investigation",
          severity: "critical",
          title: `${code} duplicate deposit claim UTR`,
          description: `Reference ${claim.depositReference} (₹${claim.claimedAmount.toLocaleString("en-IN")}) appears more than once.`,
          amount: claim.claimedAmount,
          date: claim.depositDate,
          relatedRecordId: claim.id,
          status: "open",
        });
      } else {
        seenUtrMap.set(utrKey, claim);
      }
    }

    const recMatches = matchesByRecord.get(claim.id) ?? [];
    if (recMatches.length > 0) {
      const credited = recMatches.reduce((s, m) => s + m.matchedAmount, 0);
      const diff = claim.claimedAmount - credited;
      if (diff > 0) {
        exceptions.push({
          id: `exc_short_dep_${claim.id}`,
          storeId: claim.storeId,
          storeCode: code,
          category: "short_cash_deposit",
          label: "Requires Investigation",
          severity: diff >= 2000 ? "critical" : "high",
          title: `${code} short cash deposit credit`,
          description: `Claimed ₹${claim.claimedAmount.toLocaleString("en-IN")}, bank credited ₹${credited.toLocaleString("en-IN")} (₹${diff.toLocaleString("en-IN")} variance).`,
          amount: diff,
          date: claim.depositDate,
          relatedRecordId: claim.id,
          status: "open",
        });
      }
    }
  }

  // 4. Repeated unmatched bank credits
  const unmatchedCredits = bankLines.filter(
    (l) =>
      l.creditAmount > 0 &&
      l.duplicateStatus === "unique" &&
      !matchedLineIds.has(l.id)
  );
  if (unmatchedCredits.length > 0) {
    unmatchedCredits.forEach((line) => {
      exceptions.push({
        id: `exc_unmatched_bank_${line.id}`,
        storeId: "store_blj",
        storeCode: "HO BANK",
        category: "delayed_bank_credit",
        label: "Missing Verification",
        severity: "warning",
        title: `Unallocated bank credit ₹${line.creditAmount.toLocaleString("en-IN")}`,
        description: `${line.description} (${line.transactionDate}) is not linked to a store claim yet.`,
        amount: line.creditAmount,
        date: line.transactionDate,
        relatedRecordId: line.id,
        status: "open",
      });
    });
  }

  const rank: Record<LeakageException["severity"], number> = {
    critical: 0,
    high: 1,
    warning: 2,
  };
  return exceptions.sort((a, b) => rank[a.severity] - rank[b.severity]);
}
