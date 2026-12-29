import { describe, expect, it } from "vitest";
import {
  aggregateStorePeriodSummary,
  calculateExpectedClosingCash,
  computeAdminDashboardTotals,
  DEFAULT_CASH_CALC_CONFIG,
} from "@/lib/calculations/admin-cash";
import {
  calculateVarianceAndPercent,
  computeCashDepositRecoTableRows,
  computeDigitalRecoTableRows,
  getDynamicColumnsForSelection,
  normalizeFlexibleDate,
  runAutoMatchingEngine,
  validateAndNormalizeStatementRows,
} from "@/lib/calculations/reconciliation-engine";
import {
  BUSY_EXPORT_HEADERS,
  buildBusyExportPreviewRows,
  serializeBusyCsvRows,
  validateBusyExportRows,
} from "@/lib/calculations/busy-export";
import {
  ADMIN_BANK_ACCOUNTS,
  ADMIN_PAYMENT_MACHINES,
  ADMIN_STORES,
} from "@/data/mock/admin/stores";
import { INITIAL_DAILY_CASH_RECORDS } from "@/data/mock/admin/daily-cash-records";
import {
  INITIAL_BANK_STATEMENT_LINES,
  INITIAL_CASH_DEPOSIT_CLAIMS,
  INITIAL_DIGITAL_COLLECTIONS,
  INITIAL_RECONCILIATION_MATCHES,
} from "@/data/mock/admin/reconciliation-data";
import { INITIAL_BUSY_LEDGER_MAPPINGS } from "@/data/mock/admin/operations-config";

describe("Admin Cash Calculations", () => {
  it("calculates expected closing cash without treating swipe or revenue as physical cash", () => {
    const expected = calculateExpectedClosingCash(
      {
        openingCash: 20000,
        revenue: 250000, // contextual only
        cashInflows: 100000,
        cashDeposits: 75000,
        pettyExpenses: 2500,
        wdOutflows: 40000,
        wdInflows: 10000,
      },
      DEFAULT_CASH_CALC_CONFIG
    );
    // 20000 + 100000 - 75000 - 2500 - 40000 + 10000 = 12500
    expect(expected).toBe(12500);
  });

  it("supports configurable WD exclusion without mutating petty expenses", () => {
    const expected = calculateExpectedClosingCash(
      {
        openingCash: 20000,
        revenue: 180000,
        cashInflows: 100000,
        cashDeposits: 50000,
        pettyExpenses: 2000,
        wdOutflows: 45000,
        wdInflows: 0,
      },
      { ...DEFAULT_CASH_CALC_CONFIG, wdMode: "exclude_wd_from_cash" }
    );
    // 20000 + 100000 - 50000 - 2000 = 68000
    expect(expected).toBe(68000);
  });

  it("aggregates all 26 stores across the period and flags discrepancies & missing entries", () => {
    const summaries = ADMIN_STORES.map((store) =>
      aggregateStorePeriodSummary(
        store,
        INITIAL_DAILY_CASH_RECORDS,
        "2026-12-21",
        "2026-12-28"
      )
    );
    const totals = computeAdminDashboardTotals(summaries);
    expect(summaries).toHaveLength(26);
    expect(totals.storesWithDiscrepancies).toBeGreaterThanOrEqual(3);
    expect(totals.storesMissingEntries).toBeGreaterThanOrEqual(1);
    const blj = summaries.find((s) => s.store.code === "BLJ");
    expect(blj).toBeDefined();
    expect(blj?.wdOutflows).toBe(87000);
  });
});

describe("Digital & Cash Deposit Variance and Dynamic Columns", () => {
  it("calculates variance and percentage accurately and handles zero denominators safely", () => {
    expect(calculateVarianceAndPercent(400, 395)).toEqual({
      variance: 5,
      absoluteVariance: 5,
      variancePercent: 1.25,
      direction: "shortfall",
    });
    expect(calculateVarianceAndPercent(0, 100)).toEqual({
      variance: -100,
      absoluteVariance: 100,
      variancePercent: 0,
      direction: "excess",
    });
  });

  it("generates store-specific dynamic payment machines and bank accounts", () => {
    const bljMachines = getDynamicColumnsForSelection(ADMIN_PAYMENT_MACHINES, [
      "store_blj",
    ]);
    expect(bljMachines.map((m) => m.displayName)).toEqual([
      "BLJ 40008328",
      "BLJ 40050300",
      "BLJ 40025728",
      "BLJ HDFC BB",
    ]);

    const ldmMachines = getDynamicColumnsForSelection(ADMIN_PAYMENT_MACHINES, [
      "store_ldm",
    ]);
    expect(ldmMachines.map((m) => m.displayName)).toEqual([
      "LDM 77102401",
      "LDM 77102402",
      "LDM Paytm QR",
    ]);

    const bljAccounts = getDynamicColumnsForSelection(ADMIN_BANK_ACCOUNTS, [
      "store_blj",
    ]);
    expect(bljAccounts.map((a) => a.displayName)).toEqual([
      "HDFC 08860",
      "PNB 0920",
      "SBI 980130",
      "BLJ HDFC BB",
    ]);
  });

  it("respects date & store filters and distinguishes pending settlements from shortfalls", () => {
    const bljRows = computeDigitalRecoTableRows({
      collections: INITIAL_DIGITAL_COLLECTIONS,
      matches: INITIAL_RECONCILIATION_MATCHES,
      stores: ADMIN_STORES,
      dateFrom: "2026-12-21",
      dateTo: "2026-12-28",
      selectedStoreIds: ["store_blj"],
      referenceDate: "2026-12-28",
    });
    expect(bljRows).toHaveLength(8);
    const dec28 = bljRows.find((r) => r.date === "2026-12-28");
    expect(dec28?.status).toBe("pending_settlement");

    const cashRows = computeCashDepositRecoTableRows({
      claims: INITIAL_CASH_DEPOSIT_CLAIMS,
      matches: INITIAL_RECONCILIATION_MATCHES,
      stores: ADMIN_STORES,
      dateFrom: "2026-12-26",
      dateTo: "2026-12-26",
      selectedStoreIds: ["store_blj"],
      referenceDate: "2026-12-28",
    });
    expect(cashRows).toHaveLength(1);
    expect(cashRows[0].variance).toBe(5000);
    expect(cashRows[0].status).toBe("partially_matched");
  });
});

describe("Statement Validation, Duplicates & Matching Engine", () => {
  it("validates dates/amounts and detects both existing and intra-file duplicate lines", () => {
    const existingLine = INITIAL_BANK_STATEMENT_LINES[0];
    const parsed = validateAndNormalizeStatementRows(
      [
        // Duplicate of existing line
        {
          Date: existingLine.transactionDate,
          Desc: existingLine.description,
          Cr: existingLine.creditAmount,
          Dr: 0,
          UTR: existingLine.referenceNumber,
          Bal: 100000,
        },
        // Valid new line
        {
          Date: "28/12/2026",
          Desc: "NEW CREDIT",
          Cr: 15000,
          Dr: 0,
          UTR: "UTR-NEW-999",
          Bal: 115000,
        },
        // Duplicate inside same file
        {
          Date: "2026-12-28",
          Desc: "NEW CREDIT DUPLICATE",
          Cr: 15000,
          Dr: 0,
          UTR: "UTR-NEW-999",
          Bal: 115000,
        },
        // Invalid date & zero amounts
        {
          Date: "not-a-date",
          Desc: "",
          Cr: 0,
          Dr: 0,
          UTR: "",
          Bal: 0,
        },
      ],
      {
        transactionDate: "Date",
        description: "Desc",
        credit: "Cr",
        debit: "Dr",
        referenceNumber: "UTR",
        balance: "Bal",
      },
      existingLine.bankAccountId,
      INITIAL_BANK_STATEMENT_LINES
    );

    expect(parsed[0].isDuplicate).toBe(true);
    expect(parsed[1].isValid && !parsed[1].isDuplicate).toBe(true);
    expect(parsed[2].isDuplicate).toBe(true);
    expect(parsed[3].isValid).toBe(false);
  });

  it("auto-matches exact UTRs and many-to-one batched credits as probable matches", () => {
    const newMatches = runAutoMatchingEngine({
      reconciliationType: "digital",
      collections: [
        {
          id: "c1",
          storeId: "store_ldm",
          paymentMachineId: "mach_ldm_1",
          collectionDate: "2026-12-27",
          reportedAmount: 10000,
          settlementReference: "REF-1",
          expectedSettlementDate: "2026-12-28",
          submittedBy: "Rajesh",
        },
        {
          id: "c2",
          storeId: "store_ldm",
          paymentMachineId: "mach_ldm_2",
          collectionDate: "2026-12-27",
          reportedAmount: 15000,
          settlementReference: "REF-2",
          expectedSettlementDate: "2026-12-28",
          submittedBy: "Rajesh",
        },
      ],
      claims: [],
      machines: ADMIN_PAYMENT_MACHINES,
      bankAccounts: ADMIN_BANK_ACCOUNTS,
      bankLines: [
        {
          id: "l_batch",
          uploadId: "u1",
          bankAccountId: "acc_ldm_1",
          transactionDate: "2026-12-28",
          valueDate: "2026-12-28",
          description: "COMBINED NODAL SETTLEMENT",
          referenceNumber: "BATCH-LDM-28",
          creditAmount: 25000,
          debitAmount: 0,
          runningBalance: 25000,
          duplicateStatus: "unique",
        },
      ],
      existingMatches: [],
      settlementWindowDays: 2,
    });

    expect(newMatches).toHaveLength(2);
    expect(newMatches.every((m) => m.matchMethod === "batched_date_window")).toBe(
      true
    );
    expect(newMatches.every((m) => m.matchStatus === "probable")).toBe(true);
  });
});

describe("Busy Accounting Format Export", () => {
  it("generates exact 6 headers and strictly balanced debit/credit rows", () => {
    const rows = buildBusyExportPreviewRows({
      stores: ADMIN_STORES,
      dailyRecords: INITIAL_DAILY_CASH_RECORDS,
      digitalCollections: INITIAL_DIGITAL_COLLECTIONS,
      cashDepositClaims: INITIAL_CASH_DEPOSIT_CLAIMS,
      matches: INITIAL_RECONCILIATION_MATCHES,
      mappings: INITIAL_BUSY_LEDGER_MAPPINGS,
      dateFrom: "2026-12-21",
      dateTo: "2026-12-24",
      selectedStoreIds: ["store_blj"],
      categories: ["digital_settlement", "cash_deposit", "petty_cash", "wd_transfer"],
      includePending: false,
    });

    const validation = validateBusyExportRows(rows);
    expect(validation.isValid).toBe(true);
    expect(validation.isBalanced).toBe(true);
    expect(validation.totalDebit).toBe(validation.totalCredit);
    expect(validation.totalDebit).toBeGreaterThan(0);

    const csv = serializeBusyCsvRows(rows);
    expect(csv[0]).toEqual([...BUSY_EXPORT_HEADERS]);
  });

  it("parses Excel serial dates without timezone shift and filters digital totals by bank account", () => {
    expect(normalizeFlexibleDate(46384)).toBe("2026-12-28");
    expect(normalizeFlexibleDate(46384.00011574074)).toBe("2026-12-28");
    expect(normalizeFlexibleDate("28/12/2026")).toBe("2026-12-28");

    const filteredRows = computeDigitalRecoTableRows({
      collections: INITIAL_DIGITAL_COLLECTIONS,
      matches: INITIAL_RECONCILIATION_MATCHES,
      stores: ADMIN_STORES,
      machines: ADMIN_PAYMENT_MACHINES,
      dateFrom: "2026-12-21",
      dateTo: "2026-12-21",
      selectedStoreIds: ["store_blj"],
      bankAccountFilterId: "acc_blj_4",
      referenceDate: "2026-12-28",
    });
    expect(filteredRows).toHaveLength(1);
    // mach_blj_1 (21,500) + mach_blj_4 (11,000) = 32,500 (not 63,500 across all 4)
    expect(filteredRows[0].totalDigital).toBe(32500);
  });
});
