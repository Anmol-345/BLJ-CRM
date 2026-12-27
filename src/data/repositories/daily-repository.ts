import { buildInitialDailyRecords } from "@/data/mock/daily-records";
import { calculateDenominationTotal } from "@/lib/calculations/financial";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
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
  reset(): Promise<DailyRecord[]>;
}

export class MockDailyRepository implements DailyRepository {
  private memoryFallback: DailyRecord[] = buildInitialDailyRecords();

  private load(): DailyRecord[] {
    const stored = readStorage<DailyRecord[]>(STORAGE_KEYS.dailyRecords);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      this.memoryFallback = stored;
      return stored;
    }
    return this.memoryFallback;
  }

  private save(records: DailyRecord[]): void {
    this.memoryFallback = records;
    writeStorage(STORAGE_KEYS.dailyRecords, records);
  }

  async getAllRecords(): Promise<DailyRecord[]> {
    return [...this.load()];
  }

  async getRecordByDate(date: string): Promise<DailyRecord> {
    const records = this.load();
    return records.find((r) => r.date === date) ?? records[records.length - 1];
  }

  async updateDenomination(
    date: string,
    denominationValue: number,
    quantity: number
  ): Promise<DailyRecord> {
    const safeQty = Math.max(0, quantity);
    const updated = this.load().map((rec) => {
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
    this.save(updated);
    return this.getRecordByDate(date);
  }

  async closeDay(date: string): Promise<DailyRecord> {
    const updated = this.load().map((rec) =>
      rec.date === date
        ? { ...rec, isClosed: true, status: "done" as const }
        : rec
    );
    this.save(updated);
    return this.getRecordByDate(date);
  }

  async markVerified(date: string): Promise<DailyRecord> {
    const updated = this.load().map((rec) =>
      rec.date === date
        ? { ...rec, isVerified: true, status: "done" as const, isClosed: true }
        : rec
    );
    this.save(updated);
    return this.getRecordByDate(date);
  }

  async reset(): Promise<DailyRecord[]> {
    const fresh = buildInitialDailyRecords();
    this.save(fresh);
    return fresh;
  }
}

export const dailyRepository = new MockDailyRepository();
