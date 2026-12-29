export type StoreStatus = "active" | "inactive" | "audit_hold";

export type BankAccountType = "current" | "nodal" | "collection";

export interface BankAccount {
  id: string;
  storeId: string;
  bankName: string;
  accountIdentifier: string;
  displayName: string;
  accountType: BankAccountType;
  status: "active" | "inactive";
}

export type MachineProvider =
  | "HDFC"
  | "Paytm"
  | "Razorpay"
  | "PineLabs"
  | "BharatPe";

export interface PaymentMachine {
  id: string;
  storeId: string;
  machineCode: string;
  machineIdentifier: string;
  displayName: string;
  provider: MachineProvider;
  bankAccountId: string;
  settlementLagDays: number;
  status: "active" | "inactive";
}

export interface Store {
  id: string;
  code: string;
  name: string;
  location: string;
  region: string;
  status: StoreStatus;
  configuredMachineIds: string[];
  configuredBankAccountIds: string[];
}
