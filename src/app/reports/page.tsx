"use client";

import React from "react";
import { Download } from "lucide-react";
import {
  calculateTotalExpenses,
  calculateTotalSales,
} from "@/lib/calculations/financial";
import { formatINR } from "@/lib/currency";
import { downloadCsv } from "@/lib/utils";
import { TRANSACTION_CATEGORIES } from "@/models/transaction";
import { useBusinessStore } from "@/stores/transaction-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ReportsPage() {
  const dailyRecords = useBusinessStore((s) => s.dailyRecords);
  const transactions = useBusinessStore((s) => s.transactions);

  const monthTotalSales = dailyRecords.reduce(
    (sum, r) => sum + calculateTotalSales(r),
    0
  );
  const monthTotalExpenses = calculateTotalExpenses(transactions);

  const categoryBreakdown = TRANSACTION_CATEGORIES.map((cat) => {
    const entries = transactions.filter(
      (t) => t.category === cat && t.type === "expense"
    );
    const total = entries.reduce((sum, t) => sum + t.amount, 0);
    return { category: cat, count: entries.length, total };
  }).filter((row) => row.total > 0);

  const handleExport = () => {
    downloadCsv("blj-december-2026-reports.csv", [
      ["Category", "Entries", "Total Expense (INR)"],
      ...categoryBreakdown.map((c) => [c.category, c.count, c.total]),
    ]);
  };

  return (
    <>
      <section className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px]">
            Reports
          </h1>
          <p className="text-[12px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            December 2026 workbook rollups and category summaries.
          </p>
        </div>
        <Button size="sm" onClick={handleExport} className="md:h-10 md:px-4">
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </Button>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            MTD Recorded Sales (27 Days)
          </span>
          <p className="text-[24px] font-semibold tabular-nums mt-1">
            {formatINR(monthTotalSales)}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            MTD Ledger Expenses
          </span>
          <p className="text-[24px] font-semibold text-danger-ink dark:text-danger tabular-nums mt-1">
            {formatINR(monthTotalExpenses)}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Active Expense Categories
          </span>
          <p className="text-[24px] font-semibold text-light-primary dark:text-dark-primary tabular-nums mt-1">
            {categoryBreakdown.length}
          </p>
        </Card>
      </section>

      <Card className="p-5">
        <h2 className="text-[18px] font-semibold mb-3">
          Expense Category Breakdown
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2">Category</th>
                <th className="py-2 text-center">Entries</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-dark-border text-[14px]">
              {categoryBreakdown.map((row) => (
                <tr key={row.category}>
                  <td className="py-2.5 font-semibold">{row.category}</td>
                  <td className="py-2.5 text-center tabular-nums">
                    {row.count}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums">
                    {formatINR(row.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
