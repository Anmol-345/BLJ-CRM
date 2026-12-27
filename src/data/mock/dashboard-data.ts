export type AnalyticsRange = "7d" | "30d" | "90d";

export interface RevenueChartPoint {
  label: string;
  killer: number;
  jockey: number;
  previous: number;
}

export interface DashboardRangeDataset {
  range: AnalyticsRange;
  label: string;
  totalSales: number;
  previousSales: number;
  growthPercent: number;
  killerTotal: number;
  jockeyTotal: number;
  expenseGrowthPercent: number;
  baseCashInHand: number;
  basePaytm: number;
  baseRazorpay: number;
  baseHdfc: number;
  baseCashDiff: number;
  points: RevenueChartPoint[];
}

export interface ActivityItem {
  id: string;
  description: string;
  timeAgo: string;
}

export const DASHBOARD_DATASETS: Record<AnalyticsRange, DashboardRangeDataset> = {
  "7d": {
    range: "7d",
    label: "Last 7 Days",
    totalSales: 98400,
    previousSales: 89200,
    growthPercent: 10.3,
    killerTotal: 62400,
    jockeyTotal: 36000,
    expenseGrowthPercent: -2.4,
    baseCashInHand: 34500,
    basePaytm: 25600,
    baseRazorpay: 23600,
    baseHdfc: 14700,
    baseCashDiff: -120,
    points: [
      { label: "21 Dec", killer: 7400, jockey: 4400, previous: 10800 },
      { label: "22 Dec", killer: 6900, jockey: 4100, previous: 10200 },
      { label: "23 Dec", killer: 8200, jockey: 4800, previous: 11900 },
      { label: "24 Dec", killer: 8900, jockey: 5200, previous: 12700 },
      { label: "25 Dec", killer: 10200, jockey: 5900, previous: 14500 },
      { label: "26 Dec", killer: 9800, jockey: 5500, previous: 13800 },
      { label: "27 Dec", killer: 11000, jockey: 6100, previous: 15300 },
    ],
  },
  "30d": {
    range: "30d",
    label: "Last 30 Days",
    totalSales: 355200,
    previousSales: 311030,
    growthPercent: 14.2,
    killerTotal: 226800,
    jockeyTotal: 128400,
    expenseGrowthPercent: -3.8,
    baseCashInHand: 124500,
    basePaytm: 92400,
    baseRazorpay: 84800,
    baseHdfc: 53500,
    baseCashDiff: 150,
    points: [
      { label: "01 Dec", killer: 18400, jockey: 10200, previous: 25400 },
      { label: "04 Dec", killer: 20100, jockey: 11400, previous: 27100 },
      { label: "07 Dec", killer: 22100, jockey: 12600, previous: 29800 },
      { label: "10 Dec", killer: 20800, jockey: 11900, previous: 28900 },
      { label: "13 Dec", killer: 23400, jockey: 13200, previous: 31200 },
      { label: "16 Dec", killer: 24900, jockey: 14100, previous: 33400 },
      { label: "19 Dec", killer: 23800, jockey: 13300, previous: 32100 },
      { label: "22 Dec", killer: 24600, jockey: 13900, previous: 33900 },
      { label: "25 Dec", killer: 24900, jockey: 14200, previous: 35200 },
      { label: "27 Dec", killer: 23800, jockey: 13600, previous: 34030 },
    ],
  },
  "90d": {
    range: "90d",
    label: "Last 90 Days",
    totalSales: 1042600,
    previousSales: 968100,
    growthPercent: 7.7,
    killerTotal: 664200,
    jockeyTotal: 378400,
    expenseGrowthPercent: -1.9,
    baseCashInHand: 364900,
    basePaytm: 271100,
    baseRazorpay: 250200,
    baseHdfc: 156400,
    baseCashDiff: 150,
    points: [
      { label: "Oct W1", killer: 54200, jockey: 31200, previous: 79400 },
      { label: "Oct W3", killer: 59800, jockey: 34100, previous: 86200 },
      { label: "Nov W1", killer: 63400, jockey: 36200, previous: 91500 },
      { label: "Nov W2", killer: 65200, jockey: 37100, previous: 94200 },
      { label: "Nov W4", killer: 67800, jockey: 38600, previous: 98100 },
      { label: "Dec W1", killer: 69100, jockey: 39400, previous: 101200 },
      { label: "Dec W2", killer: 71200, jockey: 40500, previous: 104300 },
      { label: "Dec W3", killer: 72400, jockey: 41200, previous: 105800 },
      { label: "Dec W4", killer: 71100, jockey: 40300, previous: 104900 },
      { label: "Now", killer: 70000, jockey: 39800, previous: 102500 },
    ],
  },
};

export const INITIAL_ACTIVITY: ActivityItem[] = [
  { id: "act_1", description: "Priya closed POS Terminal 01", timeAgo: "10m ago" },
  { id: "act_2", description: "HDFC 90968 deposit verified", timeAgo: "1h ago" },
  { id: "act_3", description: "Killer bill KMB-1044 created", timeAgo: "2h ago" },
];
