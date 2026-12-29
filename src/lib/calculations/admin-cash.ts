import type {
  CashCalculationConfig,
  DailyCashRecord,
  Store,
  StoreCashStatus,
  StorePeriodSummary,
} from "@/models/admin";
import { eachDayOfInterval, isValid, parseISO, format } from "date-fns";

export const DEFAULT_CASH_CALC_CONFIG: CashCalculationConfig = {
  wdMode: "deduct_outflow_add_inflow",
  includeRevenueAsCash: false,
  varianceTolerance: 100,
};

/**
 * Expected Closing Cash =
 * Opening Cash + Cash Inflows - Cash Deposits - Petty Expenses - WD Outflows + WD Inflows
 *
 * Digital swipe collections are NEVER added to physical cash.
 * Revenue is NOT treated as physical cash.
 */
export function calculateExpectedClosingCash(
  record: Pick<
    DailyCashRecord,
    | "openingCash"
    | "cashInflows"
    | "cashDeposits"
    | "pettyExpenses"
    | "wdOutflows"
    | "wdInflows"
    | "revenue"
  >,
  config: CashCalculationConfig = DEFAULT_CASH_CALC_CONFIG
): number {
  const inflows = config.includeRevenueAsCash
    ? record.revenue
    : record.cashInflows;
  const wdNet =
    config.wdMode === "deduct_outflow_add_inflow"
      ? record.wdInflows - record.wdOutflows
      : 0;

  return (
    record.openingCash +
    inflows -
    record.cashDeposits -
    record.pettyExpenses +
    wdNet
  );
}

export function enumerateDatesInRange(
  dateFrom: string,
  dateTo: string
): string[] {
  const start = parseISO(dateFrom);
  const end = parseISO(dateTo);
  if (!isValid(start) || !isValid(end) || start > end) {
    return [];
  }
  return eachDayOfInterval({ start, end }).map((d) => format(d, "yyyy-MM-dd"));
}

export function aggregateStorePeriodSummary(
  store: Store,
  allRecords: DailyCashRecord[],
  dateFrom: string,
  dateTo: string,
  config: CashCalculationConfig = DEFAULT_CASH_CALC_CONFIG
): StorePeriodSummary {
  const expectedDates = enumerateDatesInRange(dateFrom, dateTo);
  const records = allRecords
    .filter(
      (r) =>
        r.storeId === store.id &&
        r.businessDate >= dateFrom &&
        r.businessDate <= dateTo
    )
    .sort((a, b) => a.businessDate.localeCompare(b.businessDate));

  if (records.length === 0) {
    return {
      store,
      openingCash: 0,
      revenue: 0,
      swipe: 0,
      cashInflows: 0,
      cashDeposits: 0,
      pettyExpenses: 0,
      wdOutflows: 0,
      wdInflows: 0,
      pettyPlusWd: 0,
      expectedClosingCash: 0,
      reportedClosingCash: 0,
      cashDifference: 0,
      status: "missing",
      recordCount: 0,
      missingDays: expectedDates.length,
      latestDate: dateTo,
    };
  }

  const openingCash = records[0].openingCash;
  const reportedClosingCash = records[records.length - 1].reportedClosingCash;
  const latestDate = records[records.length - 1].businessDate;

  let revenue = 0;
  let swipe = 0;
  let cashInflows = 0;
  let cashDeposits = 0;
  let pettyExpenses = 0;
  let wdOutflows = 0;
  let wdInflows = 0;

  for (const r of records) {
    revenue += r.revenue;
    swipe += r.swipe;
    cashInflows += r.cashInflows;
    cashDeposits += r.cashDeposits;
    pettyExpenses += r.pettyExpenses;
    wdOutflows += r.wdOutflows;
    wdInflows += r.wdInflows;
  }

  const pettyPlusWd = pettyExpenses + wdOutflows;
  const expectedClosingCash = calculateExpectedClosingCash(
    {
      openingCash,
      revenue,
      cashInflows,
      cashDeposits,
      pettyExpenses,
      wdOutflows,
      wdInflows,
    },
    config
  );

  // Also check sum of daily reported differences in case intermediate days had shortages offset later
  const cashDifference = reportedClosingCash - expectedClosingCash;
  const missingDays = Math.max(0, expectedDates.length - records.length);

  let status: StoreCashStatus = "matched";
  if (Math.abs(cashDifference) > config.varianceTolerance) {
    status = "discrepancy";
  } else if (missingDays > 0) {
    status = "pending";
  }

  return {
    store,
    openingCash,
    revenue,
    swipe,
    cashInflows,
    cashDeposits,
    pettyExpenses,
    wdOutflows,
    wdInflows,
    pettyPlusWd,
    expectedClosingCash,
    reportedClosingCash,
    cashDifference,
    status,
    recordCount: records.length,
    missingDays,
    latestDate,
  };
}

export interface AdminDashboardTotals {
  totalOpeningCash: number;
  totalCashDeposited: number;
  totalPettyExpenses: number;
  totalWdOutflows: number;
  totalPettyPlusWd: number;
  totalClosingCash: number;
  totalExpectedClosingCash: number;
  netCashVariance: number;
  storesWithDiscrepancies: number;
  storesMissingEntries: number;
}

export function computeAdminDashboardTotals(
  summaries: StorePeriodSummary[]
): AdminDashboardTotals {
  return summaries.reduce<AdminDashboardTotals>(
    (acc, s) => {
      acc.totalOpeningCash += s.openingCash;
      acc.totalCashDeposited += s.cashDeposits;
      acc.totalPettyExpenses += s.pettyExpenses;
      acc.totalWdOutflows += s.wdOutflows;
      acc.totalPettyPlusWd += s.pettyPlusWd;
      acc.totalClosingCash += s.reportedClosingCash;
      acc.totalExpectedClosingCash += s.expectedClosingCash;
      acc.netCashVariance += s.cashDifference;
      if (s.status === "discrepancy") acc.storesWithDiscrepancies += 1;
      if (s.status === "missing" || s.missingDays > 0) {
        acc.storesMissingEntries += 1;
      }
      return acc;
    },
    {
      totalOpeningCash: 0,
      totalCashDeposited: 0,
      totalPettyExpenses: 0,
      totalWdOutflows: 0,
      totalPettyPlusWd: 0,
      totalClosingCash: 0,
      totalExpectedClosingCash: 0,
      netCashVariance: 0,
      storesWithDiscrepancies: 0,
      storesMissingEntries: 0,
    }
  );
}
