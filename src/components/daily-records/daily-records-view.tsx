"use client";

import React, { useState } from "react";
import {
  Banknote,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  Landmark,
  Minus,
  Plus,
  QrCode,
} from "lucide-react";
import {
  calculateActualCash,
  calculateClosingBalance,
  calculateExpectedCash,
  calculateTotalExpenses,
  calculateTotalSales,
} from "@/lib/calculations/financial";
import { formatINR, formatSignedINR } from "@/lib/currency";
import { formatDisplayDate, formatFullDateWithWeekday } from "@/lib/date";
import { cn, downloadCsv } from "@/lib/utils";
import type { AccountChannelGroup } from "@/models/payment-account";
import { useBusinessStore } from "@/stores/transaction-store";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";

export function DailyRecordsView() {
  const selectedDate = useUiStore((s) => s.selectedDate);
  const setSelectedDate = useUiStore((s) => s.setSelectedDate);

  const dailyRecords = useBusinessStore((s) => s.dailyRecords);
  const transactions = useBusinessStore((s) => s.transactions);
  const updateDenomination = useBusinessStore((s) => s.updateDenomination);
  const closeDay = useBusinessStore((s) => s.closeDay);

  const [mobileCalendarOpen, setMobileCalendarOpen] = useState(true);
  const [closingFeedback, setClosingFeedback] = useState<string | null>(null);

  const record =
    dailyRecords.find((r) => r.date === selectedDate) ??
    dailyRecords[dailyRecords.length - 1];

  const currentIdx = dailyRecords.findIndex((r) => r.date === record.date);
  const canPrev = currentIdx > 0;
  const canNext = currentIdx >= 0 && currentIdx < dailyRecords.length - 1;

  const totalSales = calculateTotalSales(record);
  const totalDayExpenses = calculateTotalExpenses(transactions, record.date);
  const closingBalance = calculateClosingBalance(record);
  const actualCash = calculateActualCash(record);
  const expectedCash = calculateExpectedCash(record, transactions);
  const cashDiff = actualCash - expectedCash;

  const handleStep = (delta: number) => {
    const nextIdx = currentIdx + delta;
    if (nextIdx >= 0 && nextIdx < dailyRecords.length) {
      setSelectedDate(dailyRecords[nextIdx].date);
    }
  };

  const handleExport = () => {
    downloadCsv(`blj-daily-record-${record.date}.csv`, [
      ["Date", record.date],
      ["Opening Balance", record.openingBalance],
      ["Killer Sales", record.killerSales],
      ["Jockey Sales", record.jockeySales],
      ["Killer Manual Sales", record.killerManualSales],
      ["Jockey Manual Sales", record.jockeyManualSales],
      ["Total Sales", totalSales],
      ["Total Expenses", totalDayExpenses],
      ["Expected Cash", expectedCash],
      ["Actual Cash", actualCash],
      ["Cash Difference", cashDiff],
      [],
      ["Denomination (INR)", "Quantity", "Subtotal (INR)"],
      ...record.denominations.map((d) => [d.value, d.quantity, d.value * d.quantity]),
      [],
      ["Payment Account", "Today Inflow (INR)", "Balance (INR)"],
      ...record.accounts.map((a) => [a.name, a.todayInflow, a.closingBalance]),
    ]);
  };

  const handleCloseDay = async () => {
    await closeDay(record.date);
    setClosingFeedback(`Closing record submitted for ${formatDisplayDate(record.date)}.`);
    setTimeout(() => setClosingFeedback(null), 3500);
  };

  const accountIcon = (group: AccountChannelGroup) => {
    switch (group) {
      case "cash":
        return <Banknote className="w-5 h-5" />;
      case "paytm":
        return <QrCode className="w-5 h-5" />;
      case "razorpay":
        return <CreditCard className="w-5 h-5" />;
      case "hdfc":
        return <Landmark className="w-5 h-5" />;
    }
  };

  return (
    <>
      {/* Desktop Header */}
      <section className="hidden md:flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[28px] font-semibold leading-[34px] tracking-[-0.5px]">
            Daily Records
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            View and manage daily store accounting.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Select
            aria-label="Select month"
            defaultValue="2026-12"
            className="bg-light-card-surface dark:bg-dark-card-surface h-10"
          >
            <option value="2026-12">December 2026</option>
          </Select>
          <div className="inline-flex items-center gap-1 px-2 py-1 h-10 rounded-[8px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border">
            <button
              type="button"
              disabled={!canPrev}
              onClick={() => handleStep(-1)}
              aria-label="Previous day"
              className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[13px] font-semibold px-2 tabular-nums">
              {formatDisplayDate(record.date)}
            </span>
            <button
              type="button"
              disabled={!canNext}
              onClick={() => handleStep(1)}
              aria-label="Next day"
              className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <Button onClick={handleExport}>
            <Download className="w-4 h-4" />
            <span>Export Records</span>
          </Button>
        </div>
      </section>

      {/* Mobile Header & Date Stepper */}
      <section className="flex md:hidden flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.4px]">
            Daily Records
          </h1>
          <button
            type="button"
            onClick={() => setMobileCalendarOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border text-[12px] font-semibold cursor-pointer"
          >
            <CalendarIcon className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" />
            <span>Calendar</span>
          </button>
        </div>
        <Card className="p-2 rounded-[12px] flex items-center justify-between">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => handleStep(-1)}
            aria-label="Previous day"
            className="w-10 h-10 rounded-[8px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container flex items-center justify-center disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <p className="text-[15px] font-semibold tabular-nums">
              {formatFullDateWithWeekday(record.date)}
            </p>
            <p
              className={cn(
                "text-[12px] font-medium",
                record.isClosed
                  ? "text-success-ink dark:text-success"
                  : "text-warning-ink dark:text-warning"
              )}
            >
              {record.isClosed ? "Register Closed" : "Pending Reconciliation"}
            </p>
          </div>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => handleStep(1)}
            aria-label="Next day"
            className="w-10 h-10 rounded-[8px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container flex items-center justify-center disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </Card>
      </section>

      {closingFeedback && (
        <div className="px-4 py-2.5 rounded-[8px] bg-success-tint text-success-ink text-[13px] font-semibold">
          {closingFeedback}
        </div>
      )}

      {/* Main Two-Column Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left 5 Cols: Calendar + Daily Overview */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Monthly Calendar */}
          <Card
            className={cn(
              "p-4 md:p-5 flex-col gap-3",
              mobileCalendarOpen ? "flex" : "hidden md:flex"
            )}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-[16px] md:text-[18px] font-semibold">
                December 2026
              </h2>
              <div className="flex items-center gap-3 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  Done
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-warning" />
                  Pending
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-danger" />
                  Missing
                </span>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {/* Dec 1, 2026 is Tuesday -> 1 blank Monday slot */}
              <span />
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const iso = `2026-12-${String(day).padStart(2, "0")}`;
                const dayRec = dailyRecords.find((r) => r.date === iso);
                const isSelected = record.date === iso;
                const dotColor = !dayRec
                  ? "bg-light-border dark:bg-dark-border"
                  : dayRec.status === "done"
                    ? "bg-success"
                    : dayRec.status === "pending"
                      ? "bg-warning"
                      : "bg-danger";

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={!dayRec}
                    onClick={() => dayRec && setSelectedDate(iso)}
                    className={cn(
                      "py-1.5 rounded-[6px] flex flex-col items-center gap-0.5 transition-colors",
                      !dayRec && "opacity-45 cursor-default",
                      dayRec && !isSelected && "hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer",
                      isSelected &&
                        "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold shadow-sm cursor-pointer"
                    )}
                  >
                    <span className="text-[13px] tabular-nums">{day}</span>
                    <span className={cn("w-1.5 h-1.5 rounded-full", dotColor)} />
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Daily Financial Overview / Sales Summary */}
          <Card className="p-4 md:p-5 flex flex-col gap-3">
            <h2 className="text-[16px] md:text-[18px] font-semibold">
              Daily Financial Overview
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <OverviewTile
                label="Opening Balance"
                value={formatINR(record.openingBalance)}
              />
              <OverviewTile
                label="Closing Balance"
                value={formatINR(closingBalance)}
              />
              <OverviewTile
                label="Killer Sales"
                value={formatINR(record.killerSales)}
              />
              <OverviewTile
                label="Jockey Sales"
                value={formatINR(record.jockeySales)}
              />
              <OverviewTile
                label="Killer Manual Sales"
                value={formatINR(record.killerManualSales)}
              />
              <OverviewTile
                label="Jockey Manual Sales"
                value={formatINR(record.jockeyManualSales)}
              />
              <div className="p-3 rounded-[8px] bg-light-primary-container dark:bg-dark-primary-container">
                <span className="text-[12px] text-light-on-primary-container dark:text-dark-on-primary-container">
                  Total Sales
                </span>
                <p className="text-[18px] font-semibold text-light-primary dark:text-dark-primary tabular-nums mt-0.5">
                  {formatINR(totalSales)}
                </p>
              </div>
              <div className="p-3 rounded-[8px] bg-danger-tint">
                <span className="text-[12px] text-danger-ink">
                  Total Expenses
                </span>
                <p className="text-[18px] font-semibold text-danger-ink tabular-nums mt-0.5">
                  {formatINR(totalDayExpenses)}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right 7 Cols: Denomination Breakdown + Closing Summary */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <Card className="p-4 md:p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[16px] md:text-[18px] font-semibold">
                  Cash Denomination Breakdown
                </h2>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Adjust physical note &amp; coin counts
                </p>
              </div>
              <span className="text-[18px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                {formatINR(actualCash)}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-border dark:border-dark-border text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <th className="py-2">Denomination</th>
                    <th className="py-2 text-center">Quantity</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-border dark:divide-dark-border">
                  {record.denominations.map((d) => (
                    <tr key={d.value}>
                      <td className="py-2.5 text-[15px] font-semibold tabular-nums">
                        ₹{d.value}
                      </td>
                      <td className="py-2.5 text-center">
                        <div className="inline-flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateDenomination(
                                record.date,
                                d.value,
                                d.quantity - 1
                              )
                            }
                            aria-label={`Decrease ₹${d.value} count`}
                            className="w-7 h-7 rounded-full bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center hover:opacity-80 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-[13px] font-semibold tabular-nums">
                            {d.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateDenomination(
                                record.date,
                                d.value,
                                d.quantity + 1
                              )
                            }
                            aria-label={`Increase ₹${d.value} count`}
                            className="w-7 h-7 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center hover:opacity-80 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-2.5 text-right text-[13px] font-semibold tabular-nums">
                        {formatINR(d.value * d.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Closing Summary Card */}
          <div className="rounded-[12px] p-5 bg-light-primary dark:bg-dark-surface-container text-light-on-primary dark:text-dark-on-surface border border-light-primary dark:border-dark-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="grid grid-cols-3 gap-4 flex-1">
              <div>
                <span className="text-[12px] opacity-85 block">
                  Expected Cash
                </span>
                <p className="text-[16px] md:text-[18px] font-semibold tabular-nums mt-0.5">
                  {formatINR(expectedCash)}
                </p>
              </div>
              <div>
                <span className="text-[12px] opacity-85 block">
                  Actual Cash
                </span>
                <p className="text-[16px] md:text-[18px] font-semibold tabular-nums mt-0.5">
                  {formatINR(actualCash)}
                </p>
              </div>
              <div>
                <span className="text-[12px] opacity-85 block">
                  Cash Difference
                </span>
                <p className="text-[16px] md:text-[18px] font-semibold tabular-nums mt-0.5">
                  {formatSignedINR(cashDiff, { showPlus: true })}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={record.isClosed}
              onClick={handleCloseDay}
              className="h-10 px-4 rounded-[6px] bg-light-card-surface dark:bg-dark-primary text-light-primary dark:text-dark-on-primary text-[14px] font-medium shrink-0 hover:opacity-90 disabled:opacity-80 cursor-pointer"
            >
              {record.isClosed ? "Day Closed" : "Close Day"}
            </button>
          </div>
        </div>
      </section>

      {/* Payment Accounts Grid */}
      <section className="flex flex-col gap-3">
        <h2 className="text-[16px] md:text-[18px] font-semibold">
          Payment Accounts
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {record.accounts.map((acc) => (
            <Card
              key={acc.id}
              className="p-3.5 md:p-4 rounded-[12px] flex flex-col md:flex-row md:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={cn(
                    "hidden md:flex w-10 h-10 shrink-0 rounded-[8px] items-center justify-center",
                    acc.channelGroup === "cash"
                      ? "bg-success-tint text-success-ink"
                      : "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                  )}
                >
                  {accountIcon(acc.channelGroup)}
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant md:text-light-on-surface dark:md:text-dark-on-surface truncate">
                    {acc.name}
                  </p>
                  <p className="hidden md:block text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Today: +{formatINR(acc.todayInflow)}
                  </p>
                </div>
              </div>
              <div className="md:text-right">
                <p className="text-[16px] md:text-[18px] font-semibold tabular-nums">
                  {formatINR(acc.closingBalance)}
                </p>
                <p className="md:hidden text-[11px] font-medium text-success-ink dark:text-success tabular-nums">
                  +{formatINR(acc.todayInflow)} today
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}

function OverviewTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-[8px] bg-light-surface dark:bg-dark-surface-container">
      <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block">
        {label}
      </span>
      <p className="text-[15px] font-semibold tabular-nums mt-0.5 text-light-on-surface dark:text-dark-on-surface">
        {value}
      </p>
    </div>
  );
}
