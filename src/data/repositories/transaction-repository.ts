import { buildInitialTransactions } from "@/data/mock/transactions";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import type {
  PaymentAccountName,
  TransactionCategory,
  TransactionEntry,
  TransactionType,
} from "@/models/transaction";

export interface CreateTransactionInput {
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  accountName: PaymentAccountName;
  date: string;
  narration: string;
}

export interface TransactionRepository {
  getAll(): Promise<TransactionEntry[]>;
  add(input: CreateTransactionInput): Promise<TransactionEntry>;
  reset(): Promise<TransactionEntry[]>;
}

export class MockTransactionRepository implements TransactionRepository {
  private memoryFallback: TransactionEntry[] = buildInitialTransactions();

  private load(): TransactionEntry[] {
    const stored = readStorage<TransactionEntry[]>(STORAGE_KEYS.transactions);
    if (stored && Array.isArray(stored)) {
      this.memoryFallback = stored;
      return stored;
    }
    return this.memoryFallback;
  }

  private save(items: TransactionEntry[]): void {
    this.memoryFallback = items;
    writeStorage(STORAGE_KEYS.transactions, items);
  }

  private nextTransactionId(existing: TransactionEntry[]): string {
    const maxNum = existing.reduce((max, item) => {
      const m = /^TXN-2612-(\d+)$/.exec(item.id);
      const n = m ? Number(m[1]) : 0;
      return n > max ? n : max;
    }, 16);
    return `TXN-2612-${String(maxNum + 1).padStart(2, "0")}`;
  }

  async getAll(): Promise<TransactionEntry[]> {
    return [...this.load()];
  }

  async add(input: CreateTransactionInput): Promise<TransactionEntry> {
    const current = this.load();
    const entry: TransactionEntry = {
      id: this.nextTransactionId(current),
      type: input.type,
      category: input.category,
      amount: input.amount,
      accountName: input.accountName,
      date: input.date,
      narration: input.narration.trim(),
      status: "Verified",
    };
    const next = [entry, ...current];
    this.save(next);
    return entry;
  }

  async reset(): Promise<TransactionEntry[]> {
    const fresh = buildInitialTransactions();
    this.save(fresh);
    return fresh;
  }
}

export const transactionRepository = new MockTransactionRepository();
