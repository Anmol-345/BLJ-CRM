import type { CashCalculationConfig, DailyCashRecord } from "@/models/admin";
import { ADMIN_STORES } from "./stores";

export const ADMIN_PERIOD_DATES = [
  "2026-12-21",
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
  "2026-12-27",
  "2026-12-28",
] as const;

export const DEFAULT_CASH_CONFIG: CashCalculationConfig = {
  wdMode: "deduct_outflow_add_inflow",
  includeRevenueAsCash: false,
  varianceTolerance: 100,
};

// Deterministic cash figures for BLJ matching reconciliation records
const BLJ_DAILY_OVERRIDES: Record<
  string,
  {
    cashInflows: number;
    swipe: number;
    revenue: number;
    cashDeposits: number;
    pettyExpenses: number;
    wdOutflows: number;
    wdInflows: number;
    variance: number;
    notes?: string;
  }
> = {
  "2026-12-21": {
    cashInflows: 118500,
    swipe: 63500,
    revenue: 182000,
    cashDeposits: 105000,
    pettyExpenses: 1850,
    wdOutflows: 0,
    wdInflows: 0,
    variance: 0,
  },
  "2026-12-22": {
    cashInflows: 109400,
    swipe: 59800,
    revenue: 169200,
    cashDeposits: 96000,
    pettyExpenses: 2100,
    wdOutflows: 0,
    wdInflows: 0,
    variance: 0,
  },
  "2026-12-23": {
    cashInflows: 124000,
    swipe: 68200,
    revenue: 192200,
    cashDeposits: 112000,
    pettyExpenses: 1600,
    wdOutflows: 0,
    wdInflows: 0,
    variance: 0,
  },
  "2026-12-24": {
    cashInflows: 141200,
    swipe: 74500,
    revenue: 215700,
    cashDeposits: 88000,
    pettyExpenses: 2450,
    wdOutflows: 45000,
    wdInflows: 0,
    variance: 0,
    notes: "WD transfer ₹45,000 to HO Cash Vault (Ref WD-2412)",
  },
  "2026-12-25": {
    cashInflows: 136800,
    swipe: 71900,
    revenue: 208700,
    cashDeposits: 120000,
    pettyExpenses: 1900,
    wdOutflows: 0,
    wdInflows: 0,
    variance: 0,
  },
  "2026-12-26": {
    cashInflows: 129500,
    swipe: 69400,
    revenue: 198900,
    cashDeposits: 118000,
    pettyExpenses: 2250,
    wdOutflows: 0,
    wdInflows: 0,
    variance: -150,
    notes: "Minor till count shortage ₹150 under review",
  },
  "2026-12-27": {
    cashInflows: 148000,
    swipe: 78600,
    revenue: 226600,
    cashDeposits: 95000,
    pettyExpenses: 1750,
    wdOutflows: 42000,
    wdInflows: 0,
    variance: 0,
    notes: "WD transfer ₹42,000 to Regional Chest (Ref WD-2712)",
  },
  "2026-12-28": {
    cashInflows: 121600,
    swipe: 66300,
    revenue: 187900,
    cashDeposits: 108000,
    pettyExpenses: 1400,
    wdOutflows: 0,
    wdInflows: 0,
    variance: 0,
  },
};

const MANAGERS_BY_INDEX = [
  "Rajesh Verma",
  "Amit Tiwari",
  "Sandeep Gupta",
  "Pradeep Mishra",
  "Vikas Chauhan",
  "Nitin Saxena",
  "Deepak Pandey",
  "Anurag Dubey",
];

function buildInitialDailyCashRecords(): DailyCashRecord[] {
  const records: DailyCashRecord[] = [];

  ADMIN_STORES.forEach((store, storeIdx) => {
    let runningOpeningCash = 18500 + ((storeIdx * 2350) % 24000);
    const scale = 0.42 + ((storeIdx * 17) % 58) / 100;

    ADMIN_PERIOD_DATES.forEach((date, dayIdx) => {
      // Leave TKN missing on 2026-12-28 to demonstrate missing daily record alert
      if (store.code === "TKN" && date === "2026-12-28") {
        return;
      }

      if (store.code === "BLJ") {
        const blj = BLJ_DAILY_OVERRIDES[date];
        const expectedClose =
          runningOpeningCash +
          blj.cashInflows -
          blj.cashDeposits -
          blj.pettyExpenses -
          blj.wdOutflows +
          blj.wdInflows;
        const reportedClose = expectedClose + blj.variance;

        records.push({
          id: `dcr_${store.code.toLowerCase()}_${date}`,
          storeId: store.id,
          businessDate: date,
          openingCash: runningOpeningCash,
          revenue: blj.revenue,
          swipe: blj.swipe,
          cashInflows: blj.cashInflows,
          cashDeposits: blj.cashDeposits,
          pettyExpenses: blj.pettyExpenses,
          wdOutflows: blj.wdOutflows,
          wdInflows: blj.wdInflows,
          reportedClosingCash: reportedClose,
          submittedBy: "Ramesh Kumar",
          notes: blj.notes,
        });

        runningOpeningCash = reportedClose;
        return;
      }

      const dayFactor = 0.92 + ((dayIdx * 13 + storeIdx * 7) % 28) / 100;
      const cashInflows = Math.round((62000 * scale * dayFactor) / 100) * 100;
      const swipe = Math.round((34000 * scale * dayFactor) / 100) * 100;
      const revenue = cashInflows + swipe;

      let pettyExpenses = 900 + ((storeIdx * 310 + dayIdx * 170) % 1600);
      let wdOutflows = 0;
      const wdInflows =
        store.code === "KNP" && date === "2026-12-27" ? 20000 : 0;

      // Realistic WD transfers (~40k-50k) and exception triggers
      if (store.code === "LKM" && date === "2026-12-26") {
        wdOutflows = 48000;
      } else if (store.code === "KNP" && date === "2026-12-25") {
        wdOutflows = 45000;
      } else if (store.code === "LDM" && date === "2026-12-24") {
        wdOutflows = 41500;
      } else if (store.code === "RBL" && date === "2026-12-26") {
        wdOutflows = 44000;
      } else if (store.code === "PRH2" && date === "2026-12-27") {
        pettyExpenses = 6850; // triggers high petty cash indicator
      }

      const cashDeposits =
        Math.round(
          (Math.max(0, cashInflows - pettyExpenses - wdOutflows + wdInflows) *
            0.9) /
            500
        ) * 500;

      let variance = 0;
      if (
        store.code === "BLG" &&
        (date === "2026-12-24" ||
          date === "2026-12-26" ||
          date === "2026-12-28")
      ) {
        variance = -1250; // repeated cash shortage pattern
      } else if (store.code === "HRD" && date === "2026-12-27") {
        variance = -3400;
      } else if (
        store.code === "KNF" &&
        (date === "2026-12-26" || date === "2026-12-28")
      ) {
        variance = -2450;
      } else if (store.code === "ETAWAH" && date === "2026-12-25") {
        variance = 650;
      }

      const expectedClose =
        runningOpeningCash +
        cashInflows -
        cashDeposits -
        pettyExpenses -
        wdOutflows +
        wdInflows;
      const reportedClose = expectedClose + variance;

      records.push({
        id: `dcr_${store.code.toLowerCase()}_${date}`,
        storeId: store.id,
        businessDate: date,
        openingCash: runningOpeningCash,
        revenue,
        swipe,
        cashInflows,
        cashDeposits,
        pettyExpenses,
        wdOutflows,
        wdInflows,
        reportedClosingCash: reportedClose,
        submittedBy: MANAGERS_BY_INDEX[storeIdx % MANAGERS_BY_INDEX.length],
        notes:
          wdOutflows > 0 && store.code === "LKM"
            ? "WD transfer without reference code"
            : wdOutflows > 0
            ? `WD internal chest transfer Ref WD-${store.code}-${dayIdx + 21}`
            : undefined,
      });

      runningOpeningCash = reportedClose;
    });
  });

  return records;
}

export const INITIAL_DAILY_CASH_RECORDS: DailyCashRecord[] =
  buildInitialDailyCashRecords();
