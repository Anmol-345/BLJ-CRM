import { buildInitialTransactions } from "@/data/mock/transactions";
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
}

export class MockTransactionRepository implements TransactionRepository {
  private items: TransactionEntry[] = buildInitialTransactions();
  private counter = 17;

  async getAll(): Promise<TransactionEntry[]> {
    return [...this.items];
  }

  async add(input: CreateTransactionInput): Promise<TransactionEntry> {
    const entry: TransactionEntry = {
      id: `TXN-2612-${String(this.counter++).padStart(2, "0")}`,
      type: input.type,
      category: input.category,
      amount: input.amount,
      accountName: input.accountName,
      date: input.date,
      narration: input.narration.trim(),
      status: "Verified",
    };
    this.items = [entry, ...this.items];
    return entry;
  }
}

export const transactionRepository = new MockTransactionRepository();
