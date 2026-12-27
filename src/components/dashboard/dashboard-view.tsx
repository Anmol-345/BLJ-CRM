"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  Download,
  ReceiptText,
  Scale,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  DASHBOARD_DATASETS,
  type AnalyticsRange,
} from "@/data/mock/dashboard-data";
import { buildInitialTransactions } from "@/data/mock/transactions";
import {
  calculateLedgerIncome,
  calculateReconciliationSummary,
  calculateTotalExpenses,
} from "@/lib/calculations/financial";
import {
  formatINR,
  formatLakhsCompact,
  formatSignedINR,
} from "@/lib/currency";
import { formatDisplayDate } from "@/lib/date";
import { cn, downloadCsv } from "@/lib/utils";
import { useBusinessStore } from "@/stores/transaction-store";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { RevenueChart } from "./revenue-chart";

const INITIAL_INCOME_TOTAL = calculateLedgerIncome(buildInitialTransactions());

export function DashboardView() {
  const analyticsRange = useUiStore((s) => s.analyticsRange);
  const setAnalyticsRange = useUiStore((s) => s.setAnalyticsRange);
  const selectedDate = useUiStore((s) => s.selectedDate);

  const transactions = useBusinessStore((s) => s.transactions);
  const dailyRecords = useBusinessStore((s) => s.dailyRecords);
  const manualBills = useBusinessStore((s) => s.manualBills);
  const activities = useBusinessStore((s) => s.activities);

  const ds = DASHBOARD_DATASETS[analyticsRange];

  // Propagate live ledger changes into Dashboard KPIs
  const currentLedgerExpenses = calculateTotalExpenses(transactions);
  const currentLedgerIncome = calculateLedgerIncome(transactions);
  const deltaIncome = currentLedgerIncome - INITIAL_INCOME_TOTAL;

  const cashDeltaFromTx = transactions
    .slice(0, Math.max(0, transactions.length - buildInitialTransactions().length))
    .filter((t) => t.accountName === "Cash in Hand")
    .reduce(
      (sum, t) => sum + (t.type === "income" ? t.amount : -t.amount),
      0
    );

  const totalSales = ds.totalSales + deltaIncome;
  const totalExpenses = currentLedgerExpenses + (analyticsRange === "90d" ? 84200 : analyticsRange === "7d" ? 0 - 24050 : 0);
  const cashInHand = ds.baseCashInHand + cashDeltaFromTx;

  const activeRecord =
    dailyRecords.find((r) => r.date === selectedDate) ??
    dailyRecords[dailyRecords.length - 1];
  const recon = calculateReconciliationSummary(
    activeRecord,
    transactions,
    manualBills,
    dailyRecords
  );

  const cashDiff =
    analyticsRange === "7d" ? recon.cashDifference : ds.baseCashDiff;

  const channels = [
    {
      name: "Cash in Hand",
      amount: cashInHand,
      colorClass: "bg-success",
      pct: Math.round((cashInHand / totalSales) * 100),
    },
    {
      name: "Paytm",
      amount: ds.basePaytm,
      colorClass: "bg-chart-1",
      pct: Math.round((ds.basePaytm / totalSales) * 100),
    },
    {
      name: "Razorpay",
      amount: ds.baseRazorpay,
      colorClass: "bg-chart-3",
      pct: Math.round((ds.baseRazorpay / totalSales) * 100),
    },
    {
      name: "HDFC Bank",
      amount: ds.baseHdfc,
      colorClass: "bg-chart-4",
      pct: Math.round((ds.baseHdfc / totalSales) * 100),
    },
  ];

  const recentTx = transactions.slice(0, 4);

  const handleExport = () => {
    downloadCsv(`blj-dashboard-${analyticsRange}-${selectedDate}.csv`, [
      ["Metric", "Value (INR)", "Period"],
      ["Total Sales", totalSales, ds.label],
      ["Killer Sales", ds.killerTotal, ds.label],
      ["Jockey Sales", ds.jockeyTotal, ds.label],
      ["Total Expenses", totalExpenses, ds.label],
      ["Cash in Hand", cashInHand, ds.label],
      ["Cash Difference", cashDiff, ds.label],
      [],
      ["Channel", "Amount (INR)", "Share %"],
      ...channels.map((c) => [c.name, c.amount, `${c.pct}%`]),
    ]);
  };

  return (
    <>
      {/* Desktop Screen Header */}
      <section className="hidden md:flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-[34px] tracking-[-0.5px] text-light-on-surface dark:text-dark-on-surface">
            Dashboard
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Overview of your store&apos;s financial performance.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/daily-records"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-border-strong dark:hover:border-dark-border-strong transition-colors"
          >
            <Calendar className="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <span className="tabular-nums">{formatDisplayDate(selectedDate)}</span>
          </Link>
          <Select
            aria-label="Date range"
            value={analyticsRange}
            onChange={(e) => setAnalyticsRange(e.target.value as AnalyticsRange)}
            className="bg-light-card-surface dark:bg-dark-card-surface h-10"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </Select>
          <Button onClick={handleExport}>
            <Download className="w-4 h-4" />
            <span>Export</span>
          </Button>
        </div>
      </section>

      {/* Mobile Screen Header */}
      <section className="flex md:hidden items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.4px] text-light-on-surface dark:text-dark-on-surface">
            Good morning, Rajesh
          </h1>
          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Sun, 27 Dec 2026 • Financial Overview
          </p>
        </div>
        <Select
          aria-label="Date range"
          value={analyticsRange}
          onChange={(e) => setAnalyticsRange(e.target.value as AnalyticsRange)}
          className="bg-light-card-surface dark:bg-dark-card-surface py-1.5 px-2.5 text-[12px] shrink-0"
        >
          <option value="30d">Last 30D</option>
          <option value="7d">Last 7D</option>
          <option value="90d">Last 90D</option>
        </Select>
      </section>

      {/* 4 KPI Cards (2-col mobile, 4-col desktop) */}
      <section
        aria-label="Key financial metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 items-stretch"
      >
        <StatCard
          label="Total Sales"
          value={formatINR(totalSales)}
          icon={<TrendingUp className="w-4 h-4 md:w-5 md:h-5" />}
          iconBgClass="bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
          badge={<StatusBadge tone="success">+{ds.growthPercent}%</StatusBadge>}
          caption={`vs ${formatLakhsCompact(ds.previousSales)}`}
        />
        <StatCard
          label="Total Expenses"
          value={formatINR(totalExpenses)}
          icon={<ReceiptText className="w-4 h-4 md:w-5 md:h-5" />}
          iconBgClass="bg-danger-tint text-danger-ink"
          badge={
            <StatusBadge tone="success">{ds.expenseGrowthPercent}%</StatusBadge>
          }
          caption="Across 12 categories"
        />
        <StatCard
          label="Cash in Hand"
          value={formatINR(cashInHand)}
          icon={<Wallet className="w-4 h-4 md:w-5 md:h-5" />}
          iconBgClass="bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
          badge={<StatusBadge tone="primary">Verified</StatusBadge>}
          caption="Current cash position"
        />
        <StatCard
          label="Cash Difference"
          value={formatSignedINR(cashDiff)}
          valueClassName={
            cashDiff === 0
              ? "text-success-ink dark:text-success"
              : cashDiff < 0
                ? "text-danger-ink dark:text-danger"
                : "text-warning-ink dark:text-warning"
          }
          icon={<Scale className="w-4 h-4 md:w-5 md:h-5" />}
          iconBgClass={
            cashDiff < 0
              ? "bg-danger-tint text-danger-ink"
              : "bg-warning-tint text-warning-ink"
          }
          badge={
            <StatusBadge tone={cashDiff === 0 ? "success" : "warning"}>
              {cashDiff === 0 ? "Balanced" : "Pending"}
            </StatusBadge>
          }
          caption="Reconciliation review"
        />
      </section>

      {/* Revenue Analytics + Payment Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <Card className="lg:col-span-8 p-4 md:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start md:items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-[16px] md:text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Revenue Analytics
              </h2>
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums mt-0.5">
                Actual {formatINR(totalSales)} vs Previous{" "}
                {formatINR(ds.previousSales)} • Killer {formatINR(ds.killerTotal)} •
                Jockey {formatINR(ds.jockeyTotal)}
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-[8px] bg-light-surface-container dark:bg-dark-surface-container border border-light-border dark:border-dark-border">
              {(["7d", "30d", "90d"] as AnalyticsRange[]).map((r) => {
                const active = analyticsRange === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAnalyticsRange(r)}
                    className={cn(
                      "px-3 py-1 rounded-[6px] text-[12px] font-medium uppercase transition-colors cursor-pointer",
                      active
                        ? "bg-light-card-surface dark:bg-dark-surface-hover text-light-on-surface dark:text-dark-on-surface shadow-sm"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    )}
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Killer/Jockey comparison pills */}
          <div className="grid grid-cols-2 gap-2 md:hidden">
            <div className="p-2.5 rounded-[8px] bg-light-surface dark:bg-dark-surface-container flex items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-chart-1" />
                Killer
              </span>
              <span className="text-[13px] font-semibold tabular-nums">
                {formatINR(ds.killerTotal)}
              </span>
            </div>
            <div className="p-2.5 rounded-[8px] bg-light-surface dark:bg-dark-surface-container flex items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-chart-2" />
                Jockey
              </span>
              <span className="text-[13px] font-semibold tabular-nums">
                {formatINR(ds.jockeyTotal)}
              </span>
            </div>
          </div>

          {/* Desktop legend */}
          <div className="hidden md:flex items-center gap-4 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-chart-1" />
              Killer Sales
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-chart-2" />
              Jockey Sales
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-chart-muted" />
              Previous Period ({formatINR(ds.previousSales)})
            </span>
          </div>

          <RevenueChart points={ds.points} />
        </Card>

        <Card className="lg:col-span-4 p-4 md:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] md:text-[18px] font-semibold">
              Payment Breakdown
            </h2>
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {formatINR(totalSales)}
            </span>
          </div>
          <div className="flex flex-col gap-3.5">
            {channels.map((ch) => (
              <div key={ch.name}>
                <div className="flex justify-between text-[13px] mb-1.5">
                  <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {ch.name}
                  </span>
                  <span className="font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {formatINR(ch.amount)} ({ch.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all", ch.colorClass)}
                    style={{ width: `${Math.min(100, Math.max(4, ch.pct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Recent Transactions + Reconciliation & Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <Card className="lg:col-span-8 p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] md:text-[18px] font-semibold">
              Recent Transactions
            </h2>
            <Link
              href="/transactions"
              className="text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
            >
              View All
            </Link>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-3">Description</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Payment Method</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3 text-right">Amount</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border text-[13px]">
                {recentTx.map((t) => {
                  const isInc = t.type === "income";
                  return (
                    <tr
                      key={t.id}
                      className="hover:bg-light-surface/70 dark:hover:bg-dark-surface-container/60 transition-colors"
                    >
                      <td className="py-3 pr-3 font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {t.narration}
                      </td>
                      <td className="py-3 pr-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {t.category}
                      </td>
                      <td className="py-3 pr-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {t.accountName}
                      </td>
                      <td className="py-3 pr-3 tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {formatDisplayDate(t.date)}
                      </td>
                      <td
                        className={cn(
                          "py-3 pr-3 text-right font-semibold tabular-nums",
                          isInc
                            ? "text-success-ink dark:text-success"
                            : "text-danger-ink dark:text-danger"
                        )}
                      >
                        {isInc ? "+" : "-"}
                        {formatINR(t.amount)}
                      </td>
                      <td className="py-3 text-right">
                        <StatusBadge
                          tone={t.status === "Pending" ? "warning" : "success"}
                        >
                          {t.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile List */}
          <div className="md:hidden divide-y divide-light-border dark:divide-dark-border">
            {recentTx.slice(0, 3).map((t) => {
              const isInc = t.type === "income";
              return (
                <div
                  key={t.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold truncate">
                      {t.narration}
                    </p>
                    <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {t.category} • {t.accountName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={cn(
                        "text-[14px] font-semibold tabular-nums",
                        isInc
                          ? "text-success-ink dark:text-success"
                          : "text-danger-ink dark:text-danger"
                      )}
                    >
                      {isInc ? "+" : "-"}
                      {formatINR(t.amount)}
                    </p>
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        t.status === "Pending"
                          ? "text-warning-ink dark:text-warning"
                          : "text-success-ink dark:text-success"
                      )}
                    >
                      {t.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Right Column: Reconciliation + Recent Activity */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Card className="p-4 md:p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] md:text-[18px] font-semibold">
                Reconciliation Overview
              </h2>
              <Link
                href="/reconciliation"
                className="text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
              >
                Review All
              </Link>
            </div>

            {/* Desktop stacked bars */}
            <div className="hidden md:flex flex-col gap-2">
              <Link
                href="/reconciliation"
                className="flex items-center justify-between p-2.5 rounded-[8px] bg-success-tint text-success-ink hover:opacity-95 transition-opacity"
              >
                <span className="text-[13px] font-semibold">
                  Balanced records
                </span>
                <span className="text-[15px] font-semibold tabular-nums">
                  {recon.balancedCount}
                </span>
              </Link>
              <Link
                href="/reconciliation"
                className="flex items-center justify-between p-2.5 rounded-[8px] bg-warning-tint text-warning-ink hover:opacity-95 transition-opacity"
              >
                <span className="text-[13px] font-semibold">
                  Pending verification
                </span>
                <span className="text-[15px] font-semibold tabular-nums">
                  {recon.pendingCount}
                </span>
              </Link>
              <Link
                href="/reconciliation"
                className="flex items-center justify-between p-2.5 rounded-[8px] bg-danger-tint text-danger-ink hover:opacity-95 transition-opacity"
              >
                <span className="text-[13px] font-semibold">Discrepancies</span>
                <span className="text-[15px] font-semibold tabular-nums">
                  {recon.discrepancyCount}
                </span>
              </Link>
            </div>

            {/* Mobile 3-col tiles */}
            <div className="grid md:hidden grid-cols-3 gap-2">
              <Link
                href="/reconciliation"
                className="p-2.5 rounded-[8px] bg-success-tint text-success-ink flex flex-col items-center"
              >
                <span className="text-[18px] font-semibold tabular-nums">
                  {recon.balancedCount}
                </span>
                <span className="text-[11px] font-semibold">Balanced</span>
              </Link>
              <Link
                href="/reconciliation"
                className="p-2.5 rounded-[8px] bg-warning-tint text-warning-ink flex flex-col items-center"
              >
                <span className="text-[18px] font-semibold tabular-nums">
                  {recon.pendingCount}
                </span>
                <span className="text-[11px] font-semibold">Pending</span>
              </Link>
              <Link
                href="/reconciliation"
                className="p-2.5 rounded-[8px] bg-danger-tint text-danger-ink flex flex-col items-center"
              >
                <span className="text-[18px] font-semibold tabular-nums">
                  {recon.discrepancyCount}
                </span>
                <span className="text-[11px] font-semibold">Mismatch</span>
              </Link>
            </div>
          </Card>

          <Card className="p-4 md:p-5 flex flex-col gap-3">
            <h2 className="text-[16px] md:text-[18px] font-semibold">
              Recent Activity
            </h2>
            <ul className="flex flex-col gap-2.5 text-[12px]">
              {activities.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="text-light-on-surface dark:text-dark-on-surface truncate">
                    {a.description}
                  </span>
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {a.timeAgo}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>
    </>
  );
}
