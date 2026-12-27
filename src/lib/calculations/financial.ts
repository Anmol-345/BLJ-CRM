import type { DailyRecord, DenominationEntry } from "@/models/daily-record";
import type { ManualBillSummary } from "@/models/manual-bill";
import type { AccountChannelGroup } from "@/models/payment-account";
import type { TransactionEntry } from "@/models/transaction";

export function calculateDenominationTotal(
  denominations: DenominationEntry[]
): number {
  return denominations.reduce((sum, d) => sum + d.value * d.quantity, 0);
}

export function calculateTotalSales(record: DailyRecord): number {
  return (
    record.killerSales +
    record.jockeySales +
    record.killerManualSales +
    record.jockeyManualSales
  );
}

export function calculateManualSalesTotal(record: DailyRecord): number {
  return record.killerManualSales + record.jockeyManualSales;
}

export function calculateDigitalTodayTotal(record: DailyRecord): number {
  return record.accounts
    .filter((a) => a.channelGroup !== "cash")
    .reduce((sum, a) => sum + a.todayInflow, 0);
}

export function calculateChannelCollections(record: DailyRecord): number {
  return record.cashCollectedSales + calculateDigitalTodayTotal(record);
}

export function calculateSalesDifference(record: DailyRecord): number {
  return calculateChannelCollections(record) - calculateTotalSales(record);
}

export function calculateTotalExpenses(
  transactions: TransactionEntry[],
  date?: string
): number {
  return transactions
    .filter((t) => t.type === "expense" && (!date || t.date === date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function calculateLedgerIncome(
  transactions: TransactionEntry[],
  date?: string
): number {
  return transactions
    .filter((t) => t.type === "income" && (!date || t.date === date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function calculateTotalIncome(
  transactions: TransactionEntry[],
  periodSalesTotal: number
): number {
  return periodSalesTotal + calculateLedgerIncome(transactions);
}

export function calculateNetBalance(
  totalIncome: number,
  totalExpenses: number
): number {
  return totalIncome - totalExpenses;
}

export function calculateDayCashOutflows(
  record: DailyRecord,
  transactions: TransactionEntry[]
): number {
  const cashExpenses = transactions
    .filter(
      (t) =>
        t.date === record.date &&
        t.type === "expense" &&
        t.accountName === "Cash in Hand"
    )
    .reduce((sum, t) => sum + t.amount, 0);

  return record.bankDeposits + record.cashDrawerPayouts + cashExpenses;
}

export function calculateDayCashInflows(
  record: DailyRecord,
  transactions: TransactionEntry[]
): number {
  const extraCashIncome = transactions
    .filter(
      (t) =>
        t.date === record.date &&
        t.type === "income" &&
        t.accountName === "Cash in Hand"
    )
    .reduce((sum, t) => sum + t.amount, 0);
  return record.cashCollectedSales + extraCashIncome;
}

export function calculateExpectedCash(
  record: DailyRecord,
  transactions: TransactionEntry[]
): number {
  return (
    record.openingBalance +
    calculateDayCashInflows(record, transactions) -
    calculateDayCashOutflows(record, transactions)
  );
}

export function calculateActualCash(record: DailyRecord): number {
  return calculateDenominationTotal(record.denominations);
}

export function calculateCashDifference(
  actualCash: number,
  expectedCash: number
): number {
  return actualCash - expectedCash;
}

export function calculateClosingBalance(record: DailyRecord): number {
  const actualCash = calculateActualCash(record);
  return actualCash + calculateDigitalTodayTotal(record);
}

export function calculatePaymentAccountTotals(
  record: DailyRecord
): Record<AccountChannelGroup, number> {
  return {
    cash: record.cashCollectedSales,
    paytm: record.accounts
      .filter((a) => a.channelGroup === "paytm")
      .reduce((s, a) => s + a.todayInflow, 0),
    razorpay: record.accounts
      .filter((a) => a.channelGroup === "razorpay")
      .reduce((s, a) => s + a.todayInflow, 0),
    hdfc: record.accounts
      .filter((a) => a.channelGroup === "hdfc")
      .reduce((s, a) => s + a.todayInflow, 0),
  };
}

export type ReconciliationStatusType = "Balanced" | "Pending" | "Discrepancy";

export interface ReconciliationComputation {
  totalRecordedSales: number;
  totalDayExpenses: number;
  expectedCash: number;
  actualCash: number;
  cashDifference: number;
  cashExpensesAndDeposits: number;
  cashReceived: number;
  salesDifference: number;
  salesStatus: ReconciliationStatusType;
  cashStatus: ReconciliationStatusType;
  manualBillDiff: number;
  manualBillStatus: ReconciliationStatusType;
  overallStatus: ReconciliationStatusType;
  balancedCount: number;
  pendingCount: number;
  discrepancyCount: number;
}

export function calculateReconciliationSummary(
  record: DailyRecord,
  transactions: TransactionEntry[],
  manualBills: ManualBillSummary[],
  allRecords: DailyRecord[]
): ReconciliationComputation {
  const totalRecordedSales = calculateTotalSales(record);
  const totalDayExpenses = calculateTotalExpenses(transactions, record.date);
  const cashReceived = calculateDayCashInflows(record, transactions);
  const cashExpensesAndDeposits = calculateDayCashOutflows(record, transactions);
  const expectedCash = calculateExpectedCash(record, transactions);
  const actualCash = calculateActualCash(record);
  const cashDifference = calculateCashDifference(actualCash, expectedCash);
  const salesDifference = calculateSalesDifference(record);

  const salesStatus: ReconciliationStatusType =
    Math.abs(salesDifference) < 1 ? "Balanced" : "Discrepancy";
  const cashStatus: ReconciliationStatusType = record.isVerified
    ? "Balanced"
    : Math.abs(cashDifference) < 1
      ? "Balanced"
      : "Discrepancy";

  const manualBillDiff = manualBills.reduce(
    (sum, b) => sum + (b.generatedAmount - b.uploadedAmount),
    0
  );
  const manualBillStatus: ReconciliationStatusType =
    manualBillDiff === 0 ? "Balanced" : "Pending";

  const doneDays = allRecords.filter((r) => r.status === "done").length;
  const pendingBills = manualBills.filter(
    (b) => b.generatedCount > b.uploadedCount
  ).length;
  const pendingCount =
    (record.isVerified ? 0 : 1) + pendingBills;
  const discrepancyCount =
    cashStatus === "Discrepancy" || salesStatus === "Discrepancy" ? 1 : 0;
  const balancedCount = Math.max(1, doneDays + (record.isVerified ? 2 : 0) - discrepancyCount);

  let overallStatus: ReconciliationStatusType = "Balanced";
  if (discrepancyCount > 0 && record.isVerified === false) {
    overallStatus = pendingCount > 0 ? "Pending" : "Discrepancy";
  } else if (pendingCount > 0) {
    overallStatus = "Pending";
  }

  return {
    totalRecordedSales,
    totalDayExpenses,
    expectedCash,
    actualCash,
    cashDifference,
    cashExpensesAndDeposits,
    cashReceived,
    salesDifference,
    salesStatus,
    cashStatus,
    manualBillDiff,
    manualBillStatus,
    overallStatus,
    balancedCount,
    pendingCount,
    discrepancyCount,
  };
}
