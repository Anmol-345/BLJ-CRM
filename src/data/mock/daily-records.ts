import type { DailyRecord, DayCalendarStatus } from "@/models/daily-record";

const DENOM_VALUES = [500, 200, 100, 50, 20, 10, 5, 2, 1];

function makeDay(params: {
  day: number;
  status: DayCalendarStatus;
  opening: number;
  killer: number;
  jockey: number;
  killerManual: number;
  jockeyManual: number;
  cashSales: number;
  paytm1: number;
  razor1: number;
  paytm2: number;
  razor2: number;
  hdfc: number;
  bankDeposits: number;
  drawerPayouts: number;
  denomCounts: number[];
  isClosed: boolean;
  isVerified: boolean;
}): DailyRecord {
  const isoDay = String(params.day).padStart(2, "0");
  const denominations = DENOM_VALUES.map((value, idx) => ({
    value,
    quantity: params.denomCounts[idx] ?? 0,
  }));
  const countedCash = denominations.reduce(
    (s, d) => s + d.value * d.quantity,
    0
  );

  return {
    date: `2026-12-${isoDay}`,
    status: params.status,
    openingBalance: params.opening,
    killerSales: params.killer,
    jockeySales: params.jockey,
    killerManualSales: params.killerManual,
    jockeyManualSales: params.jockeyManual,
    cashCollectedSales: params.cashSales,
    bankDeposits: params.bankDeposits,
    cashDrawerPayouts: params.drawerPayouts,
    denominations,
    isClosed: params.isClosed,
    isVerified: params.isVerified,
    accounts: [
      {
        id: "acc_cash",
        name: "Cash in Hand",
        subtitle: "Physical drawer",
        channelGroup: "cash",
        openingBalance: params.opening,
        todayInflow: params.cashSales,
        closingBalance: countedCash,
      },
      {
        id: "acc_paytm_1",
        name: "Paytm 63585267",
        subtitle: "Primary UPI",
        channelGroup: "paytm",
        openingBalance: 44200,
        todayInflow: params.paytm1,
        closingBalance: 44200 + params.paytm1,
      },
      {
        id: "acc_razor_1",
        name: "Razorpay 96185191",
        subtitle: "POS Terminal 01",
        channelGroup: "razorpay",
        openingBalance: 32600,
        todayInflow: params.razor1,
        closingBalance: 32600 + params.razor1,
      },
      {
        id: "acc_paytm_2",
        name: "Paytm HRZ572",
        subtitle: "Counter 02 UPI",
        channelGroup: "paytm",
        openingBalance: 18450,
        todayInflow: params.paytm2,
        closingBalance: 18450 + params.paytm2,
      },
      {
        id: "acc_razor_2",
        name: "Razorpay HTE066",
        subtitle: "POS Terminal 02",
        channelGroup: "razorpay",
        openingBalance: 15450,
        todayInflow: params.razor2,
        closingBalance: 15450 + params.razor2,
      },
      {
        id: "acc_hdfc",
        name: "HDFC 90968",
        subtitle: "Current Bank Account",
        channelGroup: "hdfc",
        openingBalance: 192400,
        todayInflow: params.hdfc,
        closingBalance: 192400 + params.hdfc,
      },
    ],
  };
}

export function buildInitialDailyRecords(): DailyRecord[] {
  const records: DailyRecord[] = [];

  for (let d = 1; d <= 20; d++) {
    const isMissing = d === 14;
    const base = 60000 + ((d * 3700) % 24000);
    const killer = isMissing ? 0 : base;
    const jockey = isMissing ? 0 : Math.round(base * 0.56);
    const killerManual = isMissing ? 0 : 4200 + (d % 4) * 800;
    const jockeyManual = isMissing ? 0 : 2500 + (d % 3) * 500;
    const total = killer + jockey + killerManual + jockeyManual;
    const cashSales = isMissing ? 0 : Math.round(total * 0.35);
    const paytm1 = isMissing ? 0 : Math.round(total * 0.16);
    const razor1 = isMissing ? 0 : Math.round(total * 0.15);
    const paytm2 = isMissing ? 0 : Math.round(total * 0.1);
    const razor2 = isMissing ? 0 : Math.round(total * 0.09);
    const hdfc = isMissing
      ? 0
      : total - cashSales - paytm1 - razor1 - paytm2 - razor2;

    const fifties = isMissing ? 10 : 30 + (d % 10);
    const hundreds = isMissing ? 20 : 34 + (d % 8);
    const fiveHundreds = isMissing ? 20 : 42 + (d % 12);
    const counted = fiveHundreds * 500 + 30 * 200 + hundreds * 100 + fifties * 50 + 25 * 20 + 20 * 10 + 10 * 5 + 5 * 2 + 4;
    const opening = 12000;
    const bankDeposits = isMissing ? 0 : 15000;
    const drawerPayouts = isMissing
      ? 2000
      : Math.max(0, opening + cashSales - bankDeposits - counted - (d === 15 ? 3840 : 0) - (d === 20 ? 9910 : 0));

    records.push(
      makeDay({
        day: d,
        status: isMissing ? "missing" : "done",
        opening,
        killer,
        jockey,
        killerManual,
        jockeyManual,
        cashSales,
        paytm1,
        razor1,
        paytm2,
        razor2,
        hdfc,
        bankDeposits,
        drawerPayouts,
        denomCounts: [
          fiveHundreds,
          isMissing ? 10 : 30,
          hundreds,
          fifties,
          25,
          20,
          10,
          5,
          4,
        ],
        isClosed: !isMissing,
        isVerified: !isMissing,
      })
    );
  }

  // Dec 21 - 26 balanced records
  records.push(
    makeDay({
      day: 21,
      status: "done",
      opening: 12000,
      killer: 66000,
      jockey: 39000,
      killerManual: 6000,
      jockeyManual: 3000,
      cashSales: 40000,
      paytm1: 18500,
      razor1: 17000,
      paytm2: 11500,
      razor2: 10000,
      hdfc: 17000,
      bankDeposits: 15000,
      drawerPayouts: 3350,
      denomCounts: [44, 28, 36, 30, 32, 24, 10, 5, 10],
      isClosed: true,
      isVerified: true,
    }),
    makeDay({
      day: 22,
      status: "done",
      opening: 12500,
      killer: 60200,
      jockey: 35500,
      killerManual: 4800,
      jockeyManual: 2500,
      cashSales: 36500,
      paytm1: 17200,
      razor1: 15300,
      paytm2: 10200,
      razor2: 9300,
      hdfc: 14500,
      bankDeposits: 14000,
      drawerPayouts: 4220,
      denomCounts: [40, 26, 34, 28, 25, 22, 8, 6, 8],
      isClosed: true,
      isVerified: true,
    }),
    makeDay({
      day: 23,
      status: "done",
      opening: 13000,
      killer: 71500,
      jockey: 41500,
      killerManual: 6500,
      jockeyManual: 3500,
      cashSales: 43500,
      paytm1: 20400,
      razor1: 18100,
      paytm2: 12200,
      razor2: 10800,
      hdfc: 18000,
      bankDeposits: 16000,
      drawerPayouts: 4870,
      denomCounts: [46, 30, 40, 34, 30, 26, 10, 8, 4],
      isClosed: true,
      isVerified: true,
    }),
    makeDay({
      day: 24,
      status: "done",
      opening: 13800,
      killer: 76800,
      jockey: 46200,
      killerManual: 7200,
      jockeyManual: 3800,
      cashSales: 47200,
      paytm1: 22100,
      razor1: 19600,
      paytm2: 13300,
      razor2: 11800,
      hdfc: 20000,
      bankDeposits: 18000,
      drawerPayouts: 4560,
      denomCounts: [50, 32, 42, 36, 34, 28, 12, 5, 10],
      isClosed: true,
      isVerified: true,
    }),
    makeDay({
      day: 25,
      status: "done",
      opening: 14200,
      killer: 83400,
      jockey: 51200,
      killerManual: 8600,
      jockeyManual: 4800,
      cashSales: 52000,
      paytm1: 24500,
      razor1: 21400,
      paytm2: 14800,
      razor2: 13100,
      hdfc: 22200,
      bankDeposits: 20000,
      drawerPayouts: 4600,
      denomCounts: [54, 36, 44, 38, 36, 30, 12, 8, 4],
      isClosed: true,
      isVerified: true,
    }),
    makeDay({
      day: 26,
      status: "done",
      opening: 14000,
      killer: 71950,
      jockey: 41900,
      killerManual: 6500,
      jockeyManual: 3700,
      cashSales: 44150,
      paytm1: 20500,
      razor1: 18200,
      paytm2: 12100,
      razor2: 11100,
      hdfc: 18000,
      bankDeposits: 16500,
      drawerPayouts: 1630,
      denomCounts: [48, 32, 40, 32, 30, 26, 10, 5, 0],
      isClosed: true,
      isVerified: true,
    }),
    // 27 Dec 2026 — Authoritative Stitch Reference Date
    makeDay({
      day: 27,
      status: "pending",
      opening: 14500,
      killer: 86450,
      jockey: 48900,
      killerManual: 8200,
      jockeyManual: 4700,
      cashSales: 52400,
      paytm1: 24200,
      razor1: 21500,
      paytm2: 14450,
      razor2: 13300,
      hdfc: 22400,
      bankDeposits: 18000,
      drawerPayouts: 5030,
      // 500x54 + 200x38 + 100x45 + 50x42 + 20x45 + 10x35 + 5x12 + 2x8 + 1x4 = ₹42,530
      denomCounts: [54, 38, 45, 42, 45, 35, 12, 8, 4],
      isClosed: false,
      isVerified: false,
    })
  );

  return records;
}
