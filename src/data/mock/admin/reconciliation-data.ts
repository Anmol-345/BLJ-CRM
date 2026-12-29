import type {
  BankStatementLine,
  BankStatementUpload,
  CashDepositClaim,
  DigitalCollection,
  ReconciliationMatch,
} from "@/models/admin";
import { INITIAL_DAILY_CASH_RECORDS } from "./daily-cash-records";

function getDailyTotals(storeId: string, date: string) {
  const rec = INITIAL_DAILY_CASH_RECORDS.find(
    (r) => r.storeId === storeId && r.businessDate === date
  );
  return {
    swipe: rec?.swipe ?? 0,
    cashDeposits: rec?.cashDeposits ?? 0,
  };
}

// 4-part deterministic split of BLJ swipe into machines:
// mach_blj_1 (40008328), mach_blj_2 (40050300), mach_blj_3 (40025728), mach_blj_4 (HDFC BB)
const BLJ_DIGITAL_BY_DATE: Record<
  string,
  { m1: number; m2: number; m3: number; m4: number }
> = {
  "2026-12-21": { m1: 21500, m2: 16200, m3: 14800, m4: 11000 }, // 63,500
  "2026-12-22": { m1: 19800, m2: 15400, m3: 13600, m4: 11000 }, // 59,800
  "2026-12-23": { m1: 23400, m2: 17500, m3: 15300, m4: 12000 }, // 68,200
  "2026-12-24": { m1: 26500, m2: 18900, m3: 16100, m4: 13000 }, // 74,500
  "2026-12-25": { m1: 24400, m2: 18200, m3: 15800, m4: 13500 }, // 71,900
  "2026-12-26": { m1: 23600, m2: 18200, m3: 14600, m4: 13000 }, // 69,400
  "2026-12-27": { m1: 27400, m2: 19800, m3: 17200, m4: 14200 }, // 78,600
  "2026-12-28": { m1: 22100, m2: 16800, m3: 15400, m4: 12000 }, // 66,300
};

// 4-part split of BLJ cashDeposits into accounts:
// acc_blj_1 (HDFC 08860), acc_blj_2 (PNB 0920), acc_blj_3 (SBI 980130), acc_blj_4 (BLJ HDFC BB)
const BLJ_DEPOSITS_BY_DATE: Record<
  string,
  { a1: number; a2: number; a3: number; a4: number }
> = {
  "2026-12-21": { a1: 45000, a2: 22000, a3: 25000, a4: 13000 }, // 105,000
  "2026-12-22": { a1: 40000, a2: 20000, a3: 24000, a4: 12000 }, // 96,000
  "2026-12-23": { a1: 48000, a2: 24000, a3: 26000, a4: 14000 }, // 112,000
  "2026-12-24": { a1: 38000, a2: 18000, a3: 20000, a4: 12000 }, // 88,000
  "2026-12-25": { a1: 52000, a2: 25000, a3: 28000, a4: 15000 }, // 120,000
  "2026-12-26": { a1: 42000, a2: 23000, a3: 38000, a4: 15000 }, // 118,000
  "2026-12-27": { a1: 40000, a2: 19000, a3: 22000, a4: 14000 }, // 95,000
  "2026-12-28": { a1: 46000, a2: 22000, a3: 26000, a4: 14000 }, // 108,000
};

function nextDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10);
}

const OTHER_MULTI_DATES = [
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
  "2026-12-27",
  "2026-12-28",
];

function buildDigitalCollections(): DigitalCollection[] {
  const list: DigitalCollection[] = [];

  Object.entries(BLJ_DIGITAL_BY_DATE).forEach(([date, vals]) => {
    const items: Array<{ mach: string; amt: number; lag: number; code: string }> = [
      { mach: "mach_blj_1", amt: vals.m1, lag: 1, code: "8328" },
      { mach: "mach_blj_2", amt: vals.m2, lag: 1, code: "0300" },
      { mach: "mach_blj_3", amt: vals.m3, lag: 1, code: "5728" },
      { mach: "mach_blj_4", amt: vals.m4, lag: 0, code: "BB" },
    ];
    items.forEach((it) => {
      list.push({
        id: `dig_blj_${it.code}_${date}`,
        storeId: "store_blj",
        paymentMachineId: it.mach,
        collectionDate: date,
        reportedAmount: it.amt,
        settlementReference: `STL-BLJ-${it.code}-${date.replace(/-/g, "")}`,
        expectedSettlementDate: it.lag === 0 ? date : nextDay(date),
        submittedBy: "Ramesh Kumar",
      });
    });
  });

  // Add realistic multi-store records for LDM, BLG, KNP, RBL
  const extraStores = [
    {
      storeId: "store_ldm",
      machines: ["mach_ldm_1", "mach_ldm_2", "mach_ldm_3"],
      submittedBy: "Rajesh Verma",
    },
    {
      storeId: "store_blg",
      machines: ["mach_blg_1", "mach_blg_2"],
      submittedBy: "Sandeep Gupta",
    },
    {
      storeId: "store_knp",
      machines: ["mach_knp_1", "mach_knp_2", "mach_knp_3"],
      submittedBy: "Vikas Chauhan",
    },
    {
      storeId: "store_rbl",
      machines: ["mach_rbl_1", "mach_rbl_2"],
      submittedBy: "Nitin Saxena",
    },
  ];

  extraStores.forEach((st) => {
    OTHER_MULTI_DATES.forEach((date) => {
      const { swipe } = getDailyTotals(st.storeId, date);
      if (swipe <= 0) return;
      const count = st.machines.length;
      let remaining = swipe;
      st.machines.forEach((machId, idx) => {
        const amt =
          idx === count - 1
            ? remaining
            : Math.round((swipe * (idx === 0 ? 0.44 : 0.31)) / 100) * 100;
        remaining -= amt;
        list.push({
          id: `dig_${st.storeId.replace("store_", "")}_${idx + 1}_${date}`,
          storeId: st.storeId,
          paymentMachineId: machId,
          collectionDate: date,
          reportedAmount: amt,
          settlementReference: `STL-${st.storeId.slice(6).toUpperCase()}-${idx + 1}-${date.slice(5).replace("-", "")}`,
          expectedSettlementDate: idx === count - 1 ? date : nextDay(date),
          submittedBy: st.submittedBy,
        });
      });
    });
  });

  return list;
}

function buildCashDepositClaims(): CashDepositClaim[] {
  const list: CashDepositClaim[] = [];

  Object.entries(BLJ_DEPOSITS_BY_DATE).forEach(([date, vals]) => {
    const items: Array<{ acc: string; amt: number; tag: string; hasSlip: boolean }> = [
      { acc: "acc_blj_1", amt: vals.a1, tag: "HDFC", hasSlip: true },
      { acc: "acc_blj_2", amt: vals.a2, tag: "PNB", hasSlip: true },
      { acc: "acc_blj_3", amt: vals.a3, tag: "SBI", hasSlip: date !== "2026-12-27" },
      { acc: "acc_blj_4", amt: vals.a4, tag: "BB", hasSlip: true },
    ];
    items.forEach((it) => {
      list.push({
        id: `dep_blj_${it.tag}_${date}`,
        storeId: "store_blj",
        bankAccountId: it.acc,
        depositDate: date,
        claimedAmount: it.amt,
        depositReference:
          date === "2026-12-27" && it.tag === "SBI"
            ? ""
            : `UTR-${it.tag}-${date.replace(/-/g, "")}`,
        depositSlip: it.hasSlip
          ? {
              fileName: `slip_${it.tag}_${date}.jpg`,
              uploadedAt: `${date}T19:15:00`,
            }
          : undefined,
        submittedBy: "Ramesh Kumar",
        notes:
          date === "2026-12-26" && it.tag === "SBI"
            ? "Cash deposited at SBI branch counter; awaiting full clearance"
            : undefined,
      });
    });
  });

  const extraStores = [
    {
      storeId: "store_ldm",
      accounts: ["acc_ldm_1", "acc_ldm_2"],
      submittedBy: "Rajesh Verma",
    },
    {
      storeId: "store_blg",
      accounts: ["acc_blg_1", "acc_blg_2"],
      submittedBy: "Sandeep Gupta",
    },
    {
      storeId: "store_knp",
      accounts: ["acc_knp_1", "acc_knp_2", "acc_knp_3"],
      submittedBy: "Vikas Chauhan",
    },
  ];

  extraStores.forEach((st) => {
    OTHER_MULTI_DATES.forEach((date) => {
      const { cashDeposits } = getDailyTotals(st.storeId, date);
      if (cashDeposits <= 0) return;
      const count = st.accounts.length;
      let remaining = cashDeposits;
      st.accounts.forEach((accId, idx) => {
        const amt =
          idx === count - 1
            ? remaining
            : Math.round((cashDeposits * (idx === 0 ? 0.55 : 0.25)) / 500) * 500;
        remaining -= amt;
        const missingEvidence =
          st.storeId === "store_knp" && date === "2026-12-27" && idx === 1;
        list.push({
          id: `dep_${st.storeId.replace("store_", "")}_${idx + 1}_${date}`,
          storeId: st.storeId,
          bankAccountId: accId,
          depositDate: date,
          claimedAmount: amt,
          depositReference: missingEvidence
            ? ""
            : `UTR-${st.storeId.slice(6).toUpperCase()}-${idx + 1}-${date.slice(5).replace("-", "")}`,
          depositSlip: missingEvidence
            ? undefined
            : {
                fileName: `deposit_${st.storeId.slice(6)}_${date}.jpg`,
                uploadedAt: `${date}T20:05:00`,
              },
          submittedBy: st.submittedBy,
        });
      });
    });
  });

  // Add an intentional duplicate claim on BLG Dec 26 to showcase duplicate claim monitoring
  list.push({
    id: "dep_blg_dup_2026-12-26",
    storeId: "store_blg",
    bankAccountId: "acc_blg_1",
    depositDate: "2026-12-26",
    claimedAmount: 18500,
    depositReference: "UTR-BLG-1-1226",
    submittedBy: "Sandeep Gupta",
    notes: "Duplicate UTR entry flagged for verification",
  });

  return list;
}

export const INITIAL_DIGITAL_COLLECTIONS: DigitalCollection[] =
  buildDigitalCollections();

export const INITIAL_CASH_DEPOSIT_CLAIMS: CashDepositClaim[] =
  buildCashDepositClaims();

export const INITIAL_BANK_STATEMENT_UPLOADS: BankStatementUpload[] = [
  {
    id: "upl_blj_hdfc_nodal",
    bankAccountId: "acc_blj_4",
    storeId: "store_blj",
    fileName: "BLJ_HDFC_Nodal_Dec21_28.xlsx",
    fileType: "xlsx",
    uploadDate: "2026-12-28T11:30:00",
    uploadedBy: "HO Reconciliation Desk",
    periodStart: "2026-12-21",
    periodEnd: "2026-12-28",
    processingStatus: "imported",
    transactionCount: 24,
    duplicateCount: 0,
  },
  {
    id: "upl_blj_cash_banks",
    bankAccountId: "acc_blj_1",
    storeId: "store_blj",
    fileName: "BLJ_Cash_Dep_Statements_Dec21_28.csv",
    fileType: "csv",
    uploadDate: "2026-12-28T12:10:00",
    uploadedBy: "HO Reconciliation Desk",
    periodStart: "2026-12-21",
    periodEnd: "2026-12-28",
    processingStatus: "imported",
    transactionCount: 28,
    duplicateCount: 0,
  },
  {
    id: "upl_ldm_knp_blg",
    bankAccountId: "acc_ldm_1",
    fileName: "MultiStore_Regional_Credits_Dec24_28.xlsx",
    fileType: "xlsx",
    uploadDate: "2026-12-28T13:00:00",
    uploadedBy: "HO Reconciliation Desk",
    periodStart: "2026-12-24",
    periodEnd: "2026-12-28",
    processingStatus: "imported",
    transactionCount: 18,
    duplicateCount: 0,
  },
];

function buildBankStatementLinesAndMatches(): {
  lines: BankStatementLine[];
  matches: ReconciliationMatch[];
} {
  const lines: BankStatementLine[] = [];
  const matches: ReconciliationMatch[] = [];
  let runningBalance = 842500;

  // 1. BLJ Digital settlements:
  // Dec 21-24 fully exact matched (with T+1 value date for POS machines and T+0 for HDFC BB)
  const bljDates = Object.keys(BLJ_DIGITAL_BY_DATE);
  bljDates.forEach((date) => {
    const d = BLJ_DIGITAL_BY_DATE[date];

    if (date <= "2026-12-24") {
      const legs = [
        { code: "8328", machId: "mach_blj_1", acc: "acc_blj_4", amt: d.m1, settleDate: nextDay(date) },
        { code: "0300", machId: "mach_blj_2", acc: "acc_blj_1", amt: d.m2, settleDate: nextDay(date) },
        { code: "5728", machId: "mach_blj_3", acc: "acc_blj_1", amt: d.m3, settleDate: nextDay(date) },
        { code: "BB", machId: "mach_blj_4", acc: "acc_blj_4", amt: d.m4, settleDate: date },
      ];
      legs.forEach((leg) => {
        runningBalance += leg.amt;
        const lineId = `bsl_dig_blj_${leg.code}_${date}`;
        const recId = `dig_blj_${leg.code}_${date}`;
        lines.push({
          id: lineId,
          uploadId: "upl_blj_hdfc_nodal",
          bankAccountId: leg.acc,
          transactionDate: leg.settleDate,
          valueDate: leg.settleDate,
          description: `NEFT SETTLEMENT POS ${leg.code} STL-BLJ-${leg.code}-${date.replace(/-/g, "")}`,
          referenceNumber: `STL-BLJ-${leg.code}-${date.replace(/-/g, "")}`,
          creditAmount: leg.amt,
          debitAmount: 0,
          runningBalance,
          duplicateStatus: "unique",
        });
        matches.push({
          id: `m_dig_blj_${leg.code}_${date}`,
          reconciliationType: "digital",
          batchId: "batch_init_1",
          storeId: "store_blj",
          reportedRecordId: recId,
          bankStatementLineId: lineId,
          matchedAmount: leg.amt,
          matchMethod: "exact",
          matchStatus: "confirmed",
          confidenceScore: 100,
          variance: 0,
          reviewedBy: "Auto-Matcher",
          reviewedAt: `${leg.settleDate}T09:00:00`,
        });
      });
    } else if (date === "2026-12-25") {
      // Dec 25: m1 has ₹125 bank charge/shortage (24400 reported vs 24275 credited -> confirmed variance)
      // m2 & m3 exact, m4 exact
      const legs = [
        { code: "8328", reported: d.m1, credited: d.m1 - 125, acc: "acc_blj_4", settleDate: "2026-12-26", status: "confirmed" as const },
        { code: "0300", reported: d.m2, credited: d.m2, acc: "acc_blj_1", settleDate: "2026-12-26", status: "confirmed" as const },
        { code: "5728", reported: d.m3, credited: d.m3, acc: "acc_blj_1", settleDate: "2026-12-26", status: "confirmed" as const },
        { code: "BB", reported: d.m4, credited: d.m4, acc: "acc_blj_4", settleDate: "2026-12-25", status: "confirmed" as const },
      ];
      legs.forEach((leg) => {
        runningBalance += leg.credited;
        const lineId = `bsl_dig_blj_${leg.code}_${date}`;
        lines.push({
          id: lineId,
          uploadId: "upl_blj_hdfc_nodal",
          bankAccountId: leg.acc,
          transactionDate: leg.settleDate,
          valueDate: leg.settleDate,
          description: `SETTLEMENT POS ${leg.code} REF STL-BLJ-${leg.code}-20261225`,
          referenceNumber: `STL-BLJ-${leg.code}-20261225`,
          creditAmount: leg.credited,
          debitAmount: 0,
          runningBalance,
          duplicateStatus: "unique",
        });
        matches.push({
          id: `m_dig_blj_${leg.code}_${date}`,
          reconciliationType: "digital",
          batchId: "batch_init_1",
          storeId: "store_blj",
          reportedRecordId: `dig_blj_${leg.code}_${date}`,
          bankStatementLineId: lineId,
          matchedAmount: leg.credited,
          matchMethod: leg.reported === leg.credited ? "exact" : "probable_utr",
          matchStatus: leg.reported === leg.credited ? "confirmed" : "probable",
          confidenceScore: leg.reported === leg.credited ? 100 : 88,
          variance: leg.reported - leg.credited,
          reason:
            leg.reported === leg.credited
              ? undefined
              : "Bank credit ₹125 lower than POS terminal total (verify MDR/deduction)",
        });
      });
    } else if (date === "2026-12-26") {
      // Dec 26: m1 exact, m2 (18,200) + m3 (14,600) settled in ONE batched credit = 32,800 on Dec 27 (probable batched match awaiting admin confirmation!), m4 exact
      runningBalance += d.m1;
      lines.push({
        id: "bsl_dig_blj_8328_2026-12-26",
        uploadId: "upl_blj_hdfc_nodal",
        bankAccountId: "acc_blj_4",
        transactionDate: "2026-12-27",
        valueDate: "2026-12-27",
        description: "NEFT HDFC POS 40008328 STL-BLJ-8328-20261226",
        referenceNumber: "STL-BLJ-8328-20261226",
        creditAmount: d.m1,
        debitAmount: 0,
        runningBalance,
        duplicateStatus: "unique",
      });
      matches.push({
        id: "m_dig_blj_8328_2026-12-26",
        reconciliationType: "digital",
        batchId: "batch_init_1",
        storeId: "store_blj",
        reportedRecordId: "dig_blj_8328_2026-12-26",
        bankStatementLineId: "bsl_dig_blj_8328_2026-12-26",
        matchedAmount: d.m1,
        matchMethod: "exact",
        matchStatus: "confirmed",
        confidenceScore: 100,
        variance: 0,
      });

      // Batched credit for m2 + m3 on 2026-12-27
      const batchAmt = d.m2 + d.m3; // 32,800
      runningBalance += batchAmt;
      lines.push({
        id: "bsl_dig_blj_batch_2026-12-27",
        uploadId: "upl_blj_hdfc_nodal",
        bankAccountId: "acc_blj_1",
        transactionDate: "2026-12-27",
        valueDate: "2026-12-27",
        description: "BAT-HDFC-2712 PAYTM+RZP COMBINED SETTLEMENT BLJ DEC26",
        referenceNumber: "BAT-HDFC-2712",
        creditAmount: batchAmt,
        debitAmount: 0,
        runningBalance,
        duplicateStatus: "unique",
      });
      // Pre-allocate as probable match so admin can review/confirm many-to-one!
      matches.push(
        {
          id: "m_dig_blj_batch_m2_2026-12-26",
          reconciliationType: "digital",
          batchId: "batch_init_1",
          storeId: "store_blj",
          reportedRecordId: "dig_blj_0300_2026-12-26",
          bankStatementLineId: "bsl_dig_blj_batch_2026-12-27",
          matchedAmount: d.m2,
          matchMethod: "batched_date_window",
          matchStatus: "probable",
          confidenceScore: 86,
          variance: 0,
          reason: "Batched T+1 settlement combining BLJ 40050300 + BLJ 40025728",
        },
        {
          id: "m_dig_blj_batch_m3_2026-12-26",
          reconciliationType: "digital",
          batchId: "batch_init_1",
          storeId: "store_blj",
          reportedRecordId: "dig_blj_5728_2026-12-26",
          bankStatementLineId: "bsl_dig_blj_batch_2026-12-27",
          matchedAmount: d.m3,
          matchMethod: "batched_date_window",
          matchStatus: "probable",
          confidenceScore: 86,
          variance: 0,
          reason: "Batched T+1 settlement combining BLJ 40050300 + BLJ 40025728",
        }
      );

      runningBalance += d.m4;
      lines.push({
        id: "bsl_dig_blj_BB_2026-12-26",
        uploadId: "upl_blj_hdfc_nodal",
        bankAccountId: "acc_blj_4",
        transactionDate: "2026-12-26",
        valueDate: "2026-12-26",
        description: "UPI QR BLJ HDFC BB STL-BLJ-BB-20261226",
        referenceNumber: "STL-BLJ-BB-20261226",
        creditAmount: d.m4,
        debitAmount: 0,
        runningBalance,
        duplicateStatus: "unique",
      });
      matches.push({
        id: "m_dig_blj_BB_2026-12-26",
        reconciliationType: "digital",
        batchId: "batch_init_1",
        storeId: "store_blj",
        reportedRecordId: "dig_blj_BB_2026-12-26",
        bankStatementLineId: "bsl_dig_blj_BB_2026-12-26",
        matchedAmount: d.m4,
        matchMethod: "exact",
        matchStatus: "confirmed",
        confidenceScore: 100,
        variance: 0,
      });
    } else if (date === "2026-12-27") {
      // Dec 27: m1 credited ₹27,000 instead of ₹27,400 (₹400 variance!), m4 exact, m2/m3 unmatched or pending T+1 bank upload
      runningBalance += 27000;
      lines.push({
        id: "bsl_dig_blj_8328_2026-12-27",
        uploadId: "upl_blj_hdfc_nodal",
        bankAccountId: "acc_blj_4",
        transactionDate: "2026-12-28",
        valueDate: "2026-12-28",
        description: "NEFT HDFC POS 40008328 STL-BLJ-8328-20261227",
        referenceNumber: "STL-BLJ-8328-20261227",
        creditAmount: 27000,
        debitAmount: 0,
        runningBalance,
        duplicateStatus: "unique",
      });
      matches.push({
        id: "m_dig_blj_8328_2026-12-27",
        reconciliationType: "digital",
        batchId: "batch_init_1",
        storeId: "store_blj",
        reportedRecordId: "dig_blj_8328_2026-12-27",
        bankStatementLineId: "bsl_dig_blj_8328_2026-12-27",
        matchedAmount: 27000,
        matchMethod: "probable_utr",
        matchStatus: "confirmed",
        confidenceScore: 91,
        variance: 400,
        reason: "Matched by settlement reference; ₹400 short credit needs check",
      });

      runningBalance += d.m4;
      lines.push({
        id: "bsl_dig_blj_BB_2026-12-27",
        uploadId: "upl_blj_hdfc_nodal",
        bankAccountId: "acc_blj_4",
        transactionDate: "2026-12-27",
        valueDate: "2026-12-27",
        description: "UPI QR BLJ HDFC BB STL-BLJ-BB-20261227",
        referenceNumber: "STL-BLJ-BB-20261227",
        creditAmount: d.m4,
        debitAmount: 0,
        runningBalance,
        duplicateStatus: "unique",
      });
      matches.push({
        id: "m_dig_blj_BB_2026-12-27",
        reconciliationType: "digital",
        batchId: "batch_init_1",
        storeId: "store_blj",
        reportedRecordId: "dig_blj_BB_2026-12-27",
        bankStatementLineId: "bsl_dig_blj_BB_2026-12-27",
        matchedAmount: d.m4,
        matchMethod: "exact",
        matchStatus: "confirmed",
        confidenceScore: 100,
        variance: 0,
      });

      // Add an unmatched bank credit on Dec 28 (₹19,800) so manual matching has a waiting bank credit for m2 (19,800)!
      runningBalance += d.m2;
      lines.push({
        id: "bsl_dig_blj_unmatched_paytm_28",
        uploadId: "upl_blj_hdfc_nodal",
        bankAccountId: "acc_blj_1",
        transactionDate: "2026-12-28",
        valueDate: "2026-12-28",
        description: "IMPS CR PAYTM NODAL REF PT9982104",
        referenceNumber: "PT9982104",
        creditAmount: d.m2,
        debitAmount: 0,
        runningBalance,
        duplicateStatus: "unique",
      });
    } else if (date === "2026-12-28") {
      // Dec 28: m4 (T+0) matched; m1/m2/m3 expected 2026-12-29 -> Pending Settlement!
      runningBalance += d.m4;
      lines.push({
        id: "bsl_dig_blj_BB_2026-12-28",
        uploadId: "upl_blj_hdfc_nodal",
        bankAccountId: "acc_blj_4",
        transactionDate: "2026-12-28",
        valueDate: "2026-12-28",
        description: "UPI QR BLJ HDFC BB STL-BLJ-BB-20261228",
        referenceNumber: "STL-BLJ-BB-20261228",
        creditAmount: d.m4,
        debitAmount: 0,
        runningBalance,
        duplicateStatus: "unique",
      });
      matches.push({
        id: "m_dig_blj_BB_2026-12-28",
        reconciliationType: "digital",
        batchId: "batch_init_1",
        storeId: "store_blj",
        reportedRecordId: "dig_blj_BB_2026-12-28",
        bankStatementLineId: "bsl_dig_blj_BB_2026-12-28",
        matchedAmount: d.m4,
        matchMethod: "exact",
        matchStatus: "confirmed",
        confidenceScore: 100,
        variance: 0,
      });
    }
  });

  // 2. BLJ Cash Deposit bank credits
  Object.entries(BLJ_DEPOSITS_BY_DATE).forEach(([date, vals]) => {
    const accs = [
      { id: "acc_blj_1", tag: "HDFC", amt: vals.a1 },
      { id: "acc_blj_2", tag: "PNB", amt: vals.a2 },
      { id: "acc_blj_3", tag: "SBI", amt: vals.a3 },
      { id: "acc_blj_4", tag: "BB", amt: vals.a4 },
    ];

    accs.forEach((a) => {
      if (date <= "2026-12-25") {
        runningBalance += a.amt;
        const lineId = `bsl_dep_blj_${a.tag}_${date}`;
        lines.push({
          id: lineId,
          uploadId: "upl_blj_cash_banks",
          bankAccountId: a.id,
          transactionDate: date,
          valueDate: date,
          description: `BY CASH DEPOSIT ${a.tag} UTR-${a.tag}-${date.replace(/-/g, "")}`,
          referenceNumber: `UTR-${a.tag}-${date.replace(/-/g, "")}`,
          creditAmount: a.amt,
          debitAmount: 0,
          runningBalance,
          duplicateStatus: "unique",
        });
        matches.push({
          id: `m_dep_blj_${a.tag}_${date}`,
          reconciliationType: "cash_deposit",
          batchId: "batch_cash_1",
          storeId: "store_blj",
          reportedRecordId: `dep_blj_${a.tag}_${date}`,
          bankStatementLineId: lineId,
          matchedAmount: a.amt,
          matchMethod: "exact",
          matchStatus: "confirmed",
          confidenceScore: 100,
          variance: 0,
        });
      } else if (date === "2026-12-26") {
        if (a.tag === "SBI") {
          // Partial credit: claimed 38,000, bank credited 33,000 (₹5,000 short / partial!)
          runningBalance += 33000;
          const lineId = `bsl_dep_blj_${a.tag}_${date}`;
          lines.push({
            id: lineId,
            uploadId: "upl_blj_cash_banks",
            bankAccountId: a.id,
            transactionDate: "2026-12-27",
            valueDate: "2026-12-27",
            description: `CASH DEP PARTIAL SBI COUNTER UTR-SBI-20261226`,
            referenceNumber: `UTR-SBI-20261226`,
            creditAmount: 33000,
            debitAmount: 0,
            runningBalance,
            duplicateStatus: "unique",
          });
          matches.push({
            id: `m_dep_blj_${a.tag}_${date}`,
            reconciliationType: "cash_deposit",
            batchId: "batch_cash_1",
            storeId: "store_blj",
            reportedRecordId: `dep_blj_${a.tag}_${date}`,
            bankStatementLineId: lineId,
            matchedAmount: 33000,
            matchMethod: "probable_utr",
            matchStatus: "confirmed",
            confidenceScore: 89,
            variance: 5000,
            reason: "Partial cash credit ₹33,000 vs ₹38,000 claimed (₹5,000 shortfall)",
          });
        } else {
          runningBalance += a.amt;
          const lineId = `bsl_dep_blj_${a.tag}_${date}`;
          lines.push({
            id: lineId,
            uploadId: "upl_blj_cash_banks",
            bankAccountId: a.id,
            transactionDate: date,
            valueDate: date,
            description: `CASH DEPOSIT ${a.tag} UTR-${a.tag}-${date.replace(/-/g, "")}`,
            referenceNumber: `UTR-${a.tag}-${date.replace(/-/g, "")}`,
            creditAmount: a.amt,
            debitAmount: 0,
            runningBalance,
            duplicateStatus: "unique",
          });
          matches.push({
            id: `m_dep_blj_${a.tag}_${date}`,
            reconciliationType: "cash_deposit",
            batchId: "batch_cash_1",
            storeId: "store_blj",
            reportedRecordId: `dep_blj_${a.tag}_${date}`,
            bankStatementLineId: lineId,
            matchedAmount: a.amt,
            matchMethod: "exact",
            matchStatus: "confirmed",
            confidenceScore: 100,
            variance: 0,
          });
        }
      } else if (date === "2026-12-27") {
        // HDFC & PNB matched; SBI left unmatched (delayed/missing UTR); BB matched
        if (a.tag !== "SBI") {
          runningBalance += a.amt;
          const lineId = `bsl_dep_blj_${a.tag}_${date}`;
          lines.push({
            id: lineId,
            uploadId: "upl_blj_cash_banks",
            bankAccountId: a.id,
            transactionDate: date,
            valueDate: date,
            description: `CASH DEP ${a.tag} UTR-${a.tag}-${date.replace(/-/g, "")}`,
            referenceNumber: `UTR-${a.tag}-${date.replace(/-/g, "")}`,
            creditAmount: a.amt,
            debitAmount: 0,
            runningBalance,
            duplicateStatus: "unique",
          });
          matches.push({
            id: `m_dep_blj_${a.tag}_${date}`,
            reconciliationType: "cash_deposit",
            batchId: "batch_cash_1",
            storeId: "store_blj",
            reportedRecordId: `dep_blj_${a.tag}_${date}`,
            bankStatementLineId: lineId,
            matchedAmount: a.amt,
            matchMethod: "exact",
            matchStatus: "confirmed",
            confidenceScore: 100,
            variance: 0,
          });
        } else {
          // Delayed bank credit with no matching UTR description so admin can inspect/match manually
          runningBalance += a.amt;
          lines.push({
            id: "bsl_dep_blj_unmatched_sbi_28",
            uploadId: "upl_blj_cash_banks",
            bankAccountId: "acc_blj_3",
            transactionDate: "2026-12-28",
            valueDate: "2026-12-28",
            description: "SBI CDM BAREILLY BRANCH BULK DEPOSIT 22000",
            referenceNumber: "CDM-BRL-88120",
            creditAmount: a.amt,
            debitAmount: 0,
            runningBalance,
            duplicateStatus: "unique",
          });
        }
      }
      // Dec 28 cash deposits stay in Pending Settlement / awaiting afternoon bank statement
    });
  });

  // 3. LDM, BLG, KNP sample exact & discrepant bank credits
  const ldmDep24 = INITIAL_CASH_DEPOSIT_LOOKUP("dep_ldm_1_2026-12-24");
  if (ldmDep24) {
    runningBalance += ldmDep24.claimedAmount;
    lines.push({
      id: "bsl_dep_ldm_1_2026-12-24",
      uploadId: "upl_ldm_knp_blg",
      bankAccountId: ldmDep24.bankAccountId,
      transactionDate: "2026-12-24",
      valueDate: "2026-12-24",
      description: `CASH DEP LDM ${ldmDep24.depositReference}`,
      referenceNumber: ldmDep24.depositReference,
      creditAmount: ldmDep24.claimedAmount,
      debitAmount: 0,
      runningBalance,
      duplicateStatus: "unique",
    });
    matches.push({
      id: "m_dep_ldm_1_2026-12-24",
      reconciliationType: "cash_deposit",
      batchId: "batch_ldm_1",
      storeId: "store_ldm",
      reportedRecordId: ldmDep24.id,
      bankStatementLineId: "bsl_dep_ldm_1_2026-12-24",
      matchedAmount: ldmDep24.claimedAmount,
      matchMethod: "exact",
      matchStatus: "confirmed",
      confidenceScore: 100,
      variance: 0,
    });
  }

  const blgDep26 = INITIAL_CASH_DEPOSIT_LOOKUP("dep_blg_1_2026-12-26");
  if (blgDep26) {
    const shortCredit = Math.max(0, blgDep26.claimedAmount - 1850);
    runningBalance += shortCredit;
    lines.push({
      id: "bsl_dep_blg_1_2026-12-26",
      uploadId: "upl_ldm_knp_blg",
      bankAccountId: blgDep26.bankAccountId,
      transactionDate: "2026-12-26",
      valueDate: "2026-12-26",
      description: `CASH DEP BLG SHORT CREDIT ${blgDep26.depositReference}`,
      referenceNumber: blgDep26.depositReference,
      creditAmount: shortCredit,
      debitAmount: 0,
      runningBalance,
      duplicateStatus: "unique",
    });
    matches.push({
      id: "m_dep_blg_1_2026-12-26",
      reconciliationType: "cash_deposit",
      batchId: "batch_blg_1",
      storeId: "store_blg",
      reportedRecordId: blgDep26.id,
      bankStatementLineId: "bsl_dep_blg_1_2026-12-26",
      matchedAmount: shortCredit,
      matchMethod: "probable_utr",
      matchStatus: "confirmed",
      confidenceScore: 90,
      variance: 1850,
      reason: "Short cash deposit credit by ₹1,850 vs claimed slip",
    });
  }

  return { lines, matches };
}

function INITIAL_CASH_DEPOSIT_LOOKUP(id: string) {
  return INITIAL_CASH_DEPOSIT_CLAIMS.find((c) => c.id === id);
}

const BUILT_RECO = buildBankStatementLinesAndMatches();

export const INITIAL_BANK_STATEMENT_LINES: BankStatementLine[] =
  BUILT_RECO.lines;
export const INITIAL_RECONCILIATION_MATCHES: ReconciliationMatch[] =
  BUILT_RECO.matches;
