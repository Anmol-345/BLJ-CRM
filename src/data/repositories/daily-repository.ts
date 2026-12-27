import { buildInitialDailyRecords } from "@/data/mock/daily-records";
import { calculateDenominationTotal } from "@/lib/calculations/financial";
import type { DailyRecord } from "@/models/daily-record";

export interface DailyRepository {
  getAllRecords(): Promise<DailyRecord[]>;
  getRecordByDate(date: string): Promise<DailyRecord>;
  updateDenomination(
    date: string,
    denominationValue: number,
    quantity: number
  ): Promise<DailyRecord>;
  closeDay(date: string): Promise<DailyRecord>;
  markVerified(date: string): Promise<DailyRecord>;
}

export class MockDailyRepository implements DailyRepository {
  private records: DailyRecord[] = buildInitialDailyRecords();

  async getAllRecords(): Promise<DailyRecord[]> {
    return [...this.records];
  }

  async getRecordByDate(date: string): Promise<DailyRecord> {
    return (
      this.records.find((r) => r.date === date) ??
      this.records[this.records.length - 1]
    );
  }

  async updateDenomination(
    date: string,
    denominationValue: number,
    quantity: number
  ): Promise<DailyRecord> {
    const safeQty = Math.max(0, quantity);
    this.records = this.records.map((rec) => {
      if (rec.date !== date) return rec;
      const denominations = rec.denominations.map((d) =>
        d.value === denominationValue ? { ...d, quantity: safeQty } : d
      );
      const counted = calculateDenominationTotal(denominations);
      const accounts = rec.accounts.map((a) =>
        a.channelGroup === "cash" ? { ...a, closingBalance: counted } : a
      );
      return { ...rec, denominations, accounts };
    });
    return this.getRecordByDate(date);
  }

  async closeDay(date: string): Promise<DailyRecord> {
    this.records = this.records.map((rec) =>
      rec.date === date ? { ...rec, isClosed: true, status: "done" } : rec
    );
    return this.getRecordByDate(date);
  }

  async markVerified(date: string): Promise<DailyRecord> {
    this.records = this.records.map((rec) =>
      rec.date === date
        ? { ...rec, isVerified: true, status: "done", isClosed: true }
        : rec
    );
    return this.getRecordByDate(date);
  }
}

export const dailyRepository = new MockDailyRepository();
