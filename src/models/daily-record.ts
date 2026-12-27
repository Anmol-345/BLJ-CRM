import type { PaymentAccount } from "./payment-account";

export interface DenominationEntry {
  value: number;
  quantity: number;
}

export type DayCalendarStatus = "done" | "pending" | "missing";

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  status: DayCalendarStatus;
  openingBalance: number;
  killerSales: number;
  jockeySales: number;
  killerManualSales: number;
  jockeyManualSales: number;
  cashCollectedSales: number;
  bankDeposits: number;
  cashDrawerPayouts: number;
  denominations: DenominationEntry[];
  accounts: PaymentAccount[];
  isClosed: boolean;
  isVerified: boolean;
}
