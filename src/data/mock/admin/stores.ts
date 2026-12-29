import type { BankAccount, PaymentMachine, Store } from "@/models/admin";

interface StoreSeed {
  code: string;
  name: string;
  location: string;
  region: string;
  status?: Store["status"];
  machines: Array<{
    code: string;
    displayName: string;
    provider: PaymentMachine["provider"];
    lagDays: number;
  }>;
  accounts: Array<{
    bankName: string;
    accountIdentifier: string;
    displayName: string;
    accountType: BankAccount["accountType"];
  }>;
}

const STORE_SEEDS: StoreSeed[] = [
  {
    code: "BLJ",
    name: "BLJ Flagship Store",
    location: "Bareilly Civil Lines",
    region: "Rohilkhand",
    machines: [
      { code: "40008328", displayName: "BLJ 40008328", provider: "HDFC", lagDays: 1 },
      { code: "40050300", displayName: "BLJ 40050300", provider: "Paytm", lagDays: 1 },
      { code: "40025728", displayName: "BLJ 40025728", provider: "Razorpay", lagDays: 1 },
      { code: "HDFC BB", displayName: "BLJ HDFC BB", provider: "HDFC", lagDays: 0 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "08860", displayName: "HDFC 08860", accountType: "current" },
      { bankName: "Punjab National Bank", accountIdentifier: "0920", displayName: "PNB 0920", accountType: "collection" },
      { bankName: "State Bank of India", accountIdentifier: "980130", displayName: "SBI 980130", accountType: "current" },
      { bankName: "HDFC Bank", accountIdentifier: "BLJ-BB", displayName: "BLJ HDFC BB", accountType: "nodal" },
    ],
  },
  {
    code: "LDM",
    name: "LDM Lucknow Daliganj",
    location: "Lucknow Daliganj",
    region: "Awadh",
    machines: [
      { code: "77102401", displayName: "LDM 77102401", provider: "HDFC", lagDays: 1 },
      { code: "77102402", displayName: "LDM 77102402", provider: "PineLabs", lagDays: 1 },
      { code: "LDM-UPI", displayName: "LDM Paytm QR", provider: "Paytm", lagDays: 0 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "11402", displayName: "HDFC 11402", accountType: "current" },
      { bankName: "State Bank of India", accountIdentifier: "449012", displayName: "SBI 449012", accountType: "collection" },
    ],
  },
  {
    code: "BLG",
    name: "BLG Budaun Line Ganj",
    location: "Budaun",
    region: "Rohilkhand",
    status: "audit_hold",
    machines: [
      { code: "40088120", displayName: "BLG 40088120", provider: "HDFC", lagDays: 1 },
      { code: "40088121", displayName: "BLG Paytm POS", provider: "Paytm", lagDays: 1 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "22190", displayName: "HDFC 22190", accountType: "current" },
      { bankName: "Bank of Baroda", accountIdentifier: "66310", displayName: "BOB 66310", accountType: "collection" },
    ],
  },
  {
    code: "JKT",
    name: "JKT Jankipuram",
    location: "Lucknow Jankipuram",
    region: "Awadh",
    machines: [
      { code: "6011021", displayName: "JKT 6011021", provider: "Razorpay", lagDays: 1 },
      { code: "6011022", displayName: "JKT HDFC POS", provider: "HDFC", lagDays: 1 },
    ],
    accounts: [
      { bankName: "ICICI Bank", accountIdentifier: "70421", displayName: "ICICI 70421", accountType: "current" },
      { bankName: "HDFC Bank", accountIdentifier: "70499", displayName: "HDFC 70499", accountType: "nodal" },
    ],
  },
  {
    code: "RBL",
    name: "RBL Rae Bareli",
    location: "Rae Bareli Sadar",
    region: "Awadh",
    machines: [
      { code: "5100921", displayName: "RBL 5100921", provider: "PineLabs", lagDays: 1 },
      { code: "5100922", displayName: "RBL BharatPe", provider: "BharatPe", lagDays: 0 },
    ],
    accounts: [
      { bankName: "Punjab National Bank", accountIdentifier: "31208", displayName: "PNB 31208", accountType: "current" },
      { bankName: "HDFC Bank", accountIdentifier: "31290", displayName: "HDFC 31290", accountType: "collection" },
    ],
  },
  {
    code: "LHL",
    name: "LHL Lakhimpur Kheri",
    location: "Lakhimpur Main Market",
    region: "Awadh",
    machines: [
      { code: "8810101", displayName: "LHL 8810101", provider: "HDFC", lagDays: 1 },
      { code: "8810102", displayName: "LHL Paytm", provider: "Paytm", lagDays: 1 },
    ],
    accounts: [
      { bankName: "State Bank of India", accountIdentifier: "550190", displayName: "SBI 550190", accountType: "current" },
    ],
  },
  {
    code: "KNJ",
    name: "KNJ Kannauj City",
    location: "Kannauj Sarai Mira",
    region: "Kanpur Belt",
    machines: [
      { code: "990141", displayName: "KNJ 990141", provider: "Paytm", lagDays: 1 },
      { code: "990142", displayName: "KNJ HDFC", provider: "HDFC", lagDays: 1 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "41880", displayName: "HDFC 41880", accountType: "current" },
    ],
  },
  {
    code: "LML",
    name: "LML Lucknow Mahanagar",
    location: "Lucknow Mahanagar",
    region: "Awadh",
    machines: [
      { code: "3019901", displayName: "LML 3019901", provider: "HDFC", lagDays: 1 },
      { code: "3019902", displayName: "LML Razorpay", provider: "Razorpay", lagDays: 1 },
      { code: "3019903", displayName: "LML Paytm BB", provider: "Paytm", lagDays: 0 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "80810", displayName: "HDFC 80810", accountType: "current" },
      { bankName: "Axis Bank", accountIdentifier: "80855", displayName: "AXIS 80855", accountType: "collection" },
    ],
  },
  {
    code: "LKM",
    name: "LKM Lucknow Kapoorthala",
    location: "Lucknow Kapoorthala",
    region: "Awadh",
    machines: [
      { code: "3024401", displayName: "LKM 3024401", provider: "PineLabs", lagDays: 1 },
      { code: "3024402", displayName: "LKM HDFC POS", provider: "HDFC", lagDays: 1 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "90968", displayName: "HDFC 90968", accountType: "current" },
      { bankName: "Punjab National Bank", accountIdentifier: "90912", displayName: "PNB 90912", accountType: "collection" },
    ],
  },
  {
    code: "BRK",
    name: "BRK Barabanki Hub",
    location: "Barabanki Naka",
    region: "Awadh",
    machines: [
      { code: "4501201", displayName: "BRK 4501201", provider: "Paytm", lagDays: 1 },
      { code: "4501202", displayName: "BRK HDFC", provider: "HDFC", lagDays: 1 },
    ],
    accounts: [
      { bankName: "State Bank of India", accountIdentifier: "620114", displayName: "SBI 620114", accountType: "current" },
    ],
  },
  {
    code: "PPR",
    name: "PPR Pilibhit Road",
    location: "Bareilly Pilibhit Bypass",
    region: "Rohilkhand",
    machines: [
      { code: "4019901", displayName: "PPR 4019901", provider: "HDFC", lagDays: 1 },
      { code: "4019902", displayName: "PPR BharatPe", provider: "BharatPe", lagDays: 0 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "19405", displayName: "HDFC 19405", accountType: "current" },
    ],
  },
  {
    code: "ALJ",
    name: "ALJ Aliganj Sector H",
    location: "Lucknow Aliganj",
    region: "Awadh",
    machines: [
      { code: "3058801", displayName: "ALJ 3058801", provider: "Razorpay", lagDays: 1 },
      { code: "3058802", displayName: "ALJ HDFC", provider: "HDFC", lagDays: 1 },
    ],
    accounts: [
      { bankName: "ICICI Bank", accountIdentifier: "52401", displayName: "ICICI 52401", accountType: "current" },
    ],
  },
  {
    code: "KNP",
    name: "KNP Kanpur Swaroop Nagar",
    location: "Kanpur Swaroop Nagar",
    region: "Kanpur Belt",
    machines: [
      { code: "55210011", displayName: "KNP 55210011", provider: "HDFC", lagDays: 1 },
      { code: "55210012", displayName: "KNP PineLabs", provider: "PineLabs", lagDays: 1 },
      { code: "55210013", displayName: "KNP Paytm", provider: "Paytm", lagDays: 0 },
    ],
    accounts: [
      { bankName: "ICICI Bank", accountIdentifier: "30881", displayName: "ICICI 30881", accountType: "current" },
      { bankName: "HDFC Bank", accountIdentifier: "77290", displayName: "HDFC 77290", accountType: "collection" },
      { bankName: "State Bank of India", accountIdentifier: "77210", displayName: "SBI 77210", accountType: "current" },
    ],
  },
  {
    code: "VPP",
    name: "VPP Varanasi Pandeypur",
    location: "Varanasi Pandeypur",
    region: "Purvanchal",
    machines: [
      { code: "7080101", displayName: "VPP 7080101", provider: "HDFC", lagDays: 1 },
      { code: "7080102", displayName: "VPP Razorpay", provider: "Razorpay", lagDays: 1 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "65001", displayName: "HDFC 65001", accountType: "current" },
    ],
  },
  {
    code: "LKP",
    name: "LKP Lucknow Alambagh",
    location: "Lucknow Alambagh",
    region: "Awadh",
    machines: [
      { code: "3091101", displayName: "LKP 3091101", provider: "HDFC", lagDays: 1 },
      { code: "3091102", displayName: "LKP Paytm", provider: "Paytm", lagDays: 1 },
    ],
    accounts: [
      { bankName: "Punjab National Bank", accountIdentifier: "38120", displayName: "PNB 38120", accountType: "current" },
    ],
  },
  {
    code: "PRH2",
    name: "PRH2 Prayagraj Civil Lines II",
    location: "Prayagraj",
    region: "Purvanchal",
    machines: [
      { code: "7204401", displayName: "PRH2 7204401", provider: "PineLabs", lagDays: 1 },
      { code: "7204402", displayName: "PRH2 HDFC", provider: "HDFC", lagDays: 1 },
    ],
    accounts: [
      { bankName: "State Bank of India", accountIdentifier: "894120", displayName: "SBI 894120", accountType: "current" },
    ],
  },
  {
    code: "HRD",
    name: "HRD Hardoi Central",
    location: "Hardoi",
    region: "Awadh",
    machines: [
      { code: "4602201", displayName: "HRD 4602201", provider: "HDFC", lagDays: 1 },
      { code: "4602202", displayName: "HRD Paytm", provider: "Paytm", lagDays: 0 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "29410", displayName: "HDFC 29410", accountType: "current" },
    ],
  },
  {
    code: "ETAWAH",
    name: "ETAWAH Station Road",
    location: "Etawah",
    region: "Kanpur Belt",
    machines: [
      { code: "5801101", displayName: "ETAWAH 5801101", provider: "HDFC", lagDays: 1 },
      { code: "5801102", displayName: "ETAWAH Razorpay", provider: "Razorpay", lagDays: 1 },
    ],
    accounts: [
      { bankName: "Bank of Baroda", accountIdentifier: "48201", displayName: "BOB 48201", accountType: "current" },
    ],
  },
  {
    code: "KNF",
    name: "KNF Kanpur Fazalganj",
    location: "Kanpur Fazalganj",
    region: "Kanpur Belt",
    status: "audit_hold",
    machines: [
      { code: "5531001", displayName: "KNF 5531001", provider: "HDFC", lagDays: 1 },
      { code: "5531002", displayName: "KNF BharatPe", provider: "BharatPe", lagDays: 0 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "77411", displayName: "HDFC 77411", accountType: "current" },
    ],
  },
  {
    code: "KAF",
    name: "KAF Kasganj Fort",
    location: "Kasganj",
    region: "Braj",
    machines: [
      { code: "6104401", displayName: "KAF 6104401", provider: "Paytm", lagDays: 1 },
      { code: "6104402", displayName: "KAF HDFC", provider: "HDFC", lagDays: 1 },
    ],
    accounts: [
      { bankName: "State Bank of India", accountIdentifier: "330918", displayName: "SBI 330918", accountType: "current" },
    ],
  },
  {
    code: "KLC",
    name: "KLC Kalyanpur Crossing",
    location: "Kanpur Kalyanpur",
    region: "Kanpur Belt",
    machines: [
      { code: "5548801", displayName: "KLC 5548801", provider: "HDFC", lagDays: 1 },
      { code: "5548802", displayName: "KLC Razorpay", provider: "Razorpay", lagDays: 1 },
    ],
    accounts: [
      { bankName: "Axis Bank", accountIdentifier: "91204", displayName: "AXIS 91204", accountType: "current" },
    ],
  },
  {
    code: "TKN",
    name: "TKN Tulsipur Kendra",
    location: "Balrampur Tulsipur",
    region: "Purvanchal",
    machines: [
      { code: "7809901", displayName: "TKN 7809901", provider: "Paytm", lagDays: 1 },
      { code: "7809902", displayName: "TKN HDFC", provider: "HDFC", lagDays: 1 },
    ],
    accounts: [
      { bankName: "Punjab National Bank", accountIdentifier: "60421", displayName: "PNB 60421", accountType: "current" },
    ],
  },
  {
    code: "SJP",
    name: "SJP Shahjahanpur Sadar",
    location: "Shahjahanpur",
    region: "Rohilkhand",
    machines: [
      { code: "4051101", displayName: "SJP 4051101", provider: "HDFC", lagDays: 1 },
      { code: "4051102", displayName: "SJP PineLabs", provider: "PineLabs", lagDays: 1 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "14890", displayName: "HDFC 14890", accountType: "current" },
    ],
  },
  {
    code: "MRT",
    name: "MRT Meerut Abu Lane",
    location: "Meerut",
    region: "West UP",
    machines: [
      { code: "2501101", displayName: "MRT 2501101", provider: "HDFC", lagDays: 1 },
      { code: "2501102", displayName: "MRT Razorpay", provider: "Razorpay", lagDays: 1 },
    ],
    accounts: [
      { bankName: "ICICI Bank", accountIdentifier: "88420", displayName: "ICICI 88420", accountType: "current" },
    ],
  },
  {
    code: "FZD",
    name: "FZD Ayodhya Chowk",
    location: "Ayodhya",
    region: "Awadh",
    machines: [
      { code: "7302201", displayName: "FZD 7302201", provider: "HDFC", lagDays: 1 },
      { code: "7302202", displayName: "FZD Paytm", provider: "Paytm", lagDays: 0 },
    ],
    accounts: [
      { bankName: "State Bank of India", accountIdentifier: "741220", displayName: "SBI 741220", accountType: "current" },
    ],
  },
  {
    code: "GKP",
    name: "GKP Gorakhpur Golghar",
    location: "Gorakhpur",
    region: "Purvanchal",
    machines: [
      { code: "7903301", displayName: "GKP 7903301", provider: "HDFC", lagDays: 1 },
      { code: "7903302", displayName: "GKP PineLabs", provider: "PineLabs", lagDays: 1 },
    ],
    accounts: [
      { bankName: "HDFC Bank", accountIdentifier: "93012", displayName: "HDFC 93012", accountType: "current" },
    ],
  },
];

export const ADMIN_BANK_ACCOUNTS: BankAccount[] = STORE_SEEDS.flatMap((seed) => {
  const storeId = `store_${seed.code.toLowerCase()}`;
  return seed.accounts.map((acc, idx) => ({
    id: `acc_${seed.code.toLowerCase()}_${idx + 1}`,
    storeId,
    bankName: acc.bankName,
    accountIdentifier: acc.accountIdentifier,
    displayName: acc.displayName,
    accountType: acc.accountType,
    status: "active" as const,
  }));
});

export const ADMIN_PAYMENT_MACHINES: PaymentMachine[] = STORE_SEEDS.flatMap(
  (seed) => {
    const storeId = `store_${seed.code.toLowerCase()}`;
    const storeAccounts = ADMIN_BANK_ACCOUNTS.filter(
      (a) => a.storeId === storeId
    );
    const primaryAccountId = storeAccounts[0]?.id ?? "";
    const nodalAccountId =
      storeAccounts.find((a) => a.accountType === "nodal")?.id ??
      primaryAccountId;

    return seed.machines.map((m, idx) => ({
      id: `mach_${seed.code.toLowerCase()}_${idx + 1}`,
      storeId,
      machineCode: m.code,
      machineIdentifier: m.code,
      displayName: m.displayName,
      provider: m.provider,
      bankAccountId:
        m.code.includes("BB") || m.provider === "HDFC"
          ? nodalAccountId
          : primaryAccountId,
      settlementLagDays: m.lagDays,
      status: "active" as const,
    }));
  }
);

export const ADMIN_STORES: Store[] = STORE_SEEDS.map((seed) => {
  const storeId = `store_${seed.code.toLowerCase()}`;
  return {
    id: storeId,
    code: seed.code,
    name: seed.name,
    location: seed.location,
    region: seed.region,
    status: seed.status ?? "active",
    configuredMachineIds: ADMIN_PAYMENT_MACHINES.filter(
      (m) => m.storeId === storeId
    ).map((m) => m.id),
    configuredBankAccountIds: ADMIN_BANK_ACCOUNTS.filter(
      (a) => a.storeId === storeId
    ).map((a) => a.id),
  };
});
