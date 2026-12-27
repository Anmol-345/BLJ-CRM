export type TransactionType = "income" | "expense";

export type TransactionStatus = "Settled" | "Verified" | "Pending";

export const TRANSACTION_CATEGORIES = [
  "Hospitality",
  "Rent",
  "Printing & Stationery",
  "Housekeeping",
  "Electricity",
  "Repairs & Maintenance",
  "Conveyance",
  "Miscellaneous Expenses",
  "Staff Welfare",
  "Alteration",
  "Miscellaneous Receipts",
  "Bill Short",
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export const PAYMENT_ACCOUNT_NAMES = [
  "Cash in Hand",
  "Paytm 63585267",
  "Razorpay 96185191",
  "Paytm HRZ572",
  "Razorpay HTE066",
  "HDFC 90968",
] as const;

export type PaymentAccountName = (typeof PAYMENT_ACCOUNT_NAMES)[number];

export interface TransactionEntry {
  id: string;
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  narration: string;
  date: string; // YYYY-MM-DD
  accountName: PaymentAccountName;
  status: TransactionStatus;
}
