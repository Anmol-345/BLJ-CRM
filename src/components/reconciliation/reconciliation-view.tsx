"use client";

import React, { useState } from "react";
import { BadgeCheck, ChevronDown, Clock } from "lucide-react";
import {
  calculatePaymentAccountTotals,
  calculateReconciliationSummary,
  type ReconciliationStatusType,
} from "@/lib/calculations/financial";
import { formatINR, formatSignedINR } from "@/lib/currency";
import { formatFullDateWithWeekday } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useBusinessStore } from "@/stores/transaction-store";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge, type BadgeTone } from "@/components/shared/status-badge";

function toneForStatus(status: ReconciliationStatusType): BadgeTone {
  switch (status) {
    case "Balanced":
      return "success";
    case "Pending":
      return "warning";
    case "Discrepancy":
      return "danger";
  }
}

export function ReconciliationView() {
  const selectedDate = useUiStore((s) => s.selectedDate);
  const dailyRecords = useBusinessStore((s) => s.dailyRecords);
  const transactions = useBusinessStore((s) => s.transactions);
  const manualBills = useBusinessStore((s) => s.manualBills);
  const markDayVerified = useBusinessStore((s) => s.markDayVerified);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    cash: true,
    manual: true,
    sales: false,
    accounts: false,
  });

  const record =
    dailyRecords.find((r) => r.date === selectedDate) ??
    dailyRecords[dailyRecords.length - 1];
  const recon = calculateReconciliationSummary(
    record,
    transactions,
    manualBills,
    dailyRecords
  );
  const channels = calculatePaymentAccountTotals(record);

  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const cashDiffText =
    recon.cashDifference === 0
      ? "Balanced"
      : `${formatSignedINR(recon.cashDifference, { showPlus: true })} ${recon.cashDifference < 0 ? "Short" : "Over"}`;

  const bannerMessage = record.isVerified
    ? `${formatFullDateWithWeekday(record.date)} • Audit verified and signed off`
    : `${formatFullDateWithWeekday(record.date)} • ${
        recon.cashDifference < 0
          ? `Cash short by ${formatINR(Math.abs(recon.cashDifference))}`
          : recon.cashDifference > 0
            ? `Cash over by ${formatINR(recon.cashDifference)}`
            : "Cash balanced"
      }${recon.manualBillDiff > 0 ? " and 1 manual bill pending upload" : ""}`;

  return (
    <>
      {/* Header */}
      <section className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px] tracking-[-0.4px] md:tracking-[-0.5px]">
            Reconciliation
          </h1>
          <p className="text-[12px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
            <span className="hidden md:inline">
              Verify daily sales, cash and payment accounts.
            </span>
            <span className="md:hidden">
              {formatFullDateWithWeekday(record.date)}
            </span>
          </p>
        </div>
        <Button
          size="sm"
          disabled={record.isVerified}
          onClick={() => markDayVerified(record.date)}
          className="md:h-10 md:px-4 md:text-[13px]"
        >
          <BadgeCheck className="w-4 h-4" />
          <span>{record.isVerified ? "Verified" : "Mark Verified"}</span>
        </Button>
      </section>

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Recorded Sales
          </span>
          <p className="text-[18px] md:text-[28px] font-semibold tabular-nums mt-1">
            {formatINR(recon.totalRecordedSales)}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Expenses
          </span>
          <p className="text-[18px] md:text-[28px] font-semibold tabular-nums mt-1">
            {formatINR(recon.totalDayExpenses)}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Expected Cash
          </span>
          <p className="text-[18px] md:text-[28px] font-semibold tabular-nums mt-1">
            {formatINR(recon.expectedCash)}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Actual Cash
          </span>
          <p
            className={cn(
              "text-[18px] md:text-[28px] font-semibold tabular-nums mt-1",
              recon.cashDifference < 0
                ? "text-danger-ink dark:text-danger"
                : recon.cashDifference > 0
                  ? "text-warning-ink dark:text-warning"
                  : "text-success-ink dark:text-success"
            )}
          >
            {formatINR(recon.actualCash)}
            <span className="md:hidden text-[13px] font-semibold ml-1">
              ({formatSignedINR(recon.cashDifference, { showPlus: true })})
            </span>
          </p>
        </Card>
      </section>

      {/* Overall Status Banner */}
      <Card className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "w-10 h-10 md:w-11 md:h-11 shrink-0 rounded-[8px] flex items-center justify-center",
              recon.overallStatus === "Balanced"
                ? "bg-success-tint text-success-ink"
                : "bg-warning-tint text-warning-ink"
            )}
          >
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[15px] md:text-[18px] font-semibold">
              Overall Status:{" "}
              {record.isVerified
                ? "Verified"
                : recon.overallStatus === "Balanced"
                  ? "Balanced"
                  : "Pending Verification"}
            </h2>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {bannerMessage}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 md:flex items-center gap-2">
          <StatusBadge tone="success" className="justify-center">
            {recon.balancedCount} Balanced
          </StatusBadge>
          <StatusBadge tone="warning" className="justify-center">
            {recon.pendingCount} Pending
          </StatusBadge>
          <StatusBadge tone="danger" className="justify-center">
            {recon.discrepancyCount} Discrepancy
          </StatusBadge>
        </div>
      </Card>

      {/* Desktop Detailed Two-Column Reconciliation */}
      <section className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Sales Reconciliation Table */}
          <Card className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold">Sales Reconciliation</h2>
              <StatusBadge tone={toneForStatus(recon.salesStatus)}>
                {recon.salesStatus}
              </StatusBadge>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2">Channel</th>
                  <th className="py-2 text-right">Recorded</th>
                  <th className="py-2 text-right">Actual</th>
                  <th className="py-2 text-right">Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border text-[14px]">
                <tr>
                  <td className="py-2.5 text-[13px] font-semibold">
                    Killer Sales (POS)
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatINR(record.killerSales)}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatINR(record.killerSales)}
                  </td>
                  <td className="py-2.5 text-right text-success-ink dark:text-success tabular-nums">
                    ₹0
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 text-[13px] font-semibold">
                    Jockey Sales (POS)
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatINR(record.jockeySales)}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatINR(record.jockeySales)}
                  </td>
                  <td className="py-2.5 text-right text-success-ink dark:text-success tabular-nums">
                    ₹0
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 text-[13px] font-semibold">
                    Manual Sales
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatINR(
                      record.killerManualSales + record.jockeyManualSales
                    )}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatINR(
                      record.killerManualSales + record.jockeyManualSales
                    )}
                  </td>
                  <td className="py-2.5 text-right text-success-ink dark:text-success tabular-nums">
                    ₹0
                  </td>
                </tr>
                <tr className="font-semibold text-[15px]">
                  <td className="py-2.5">Total Recorded Sales</td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatINR(recon.totalRecordedSales)}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatINR(
                      recon.totalRecordedSales + recon.salesDifference
                    )}
                  </td>
                  <td className="py-2.5 text-right text-success-ink dark:text-success tabular-nums">
                    {formatSignedINR(recon.salesDifference, { showPlus: true })}
                  </td>
                </tr>
              </tbody>
            </table>
          </Card>

          {/* Manual Bill Reconciliation Table */}
          <Card className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold">
                Manual Bill Reconciliation
              </h2>
              <StatusBadge tone={toneForStatus(recon.manualBillStatus)}>
                {recon.manualBillStatus}
              </StatusBadge>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2">Brand</th>
                  <th className="py-2 text-center">Generated / Uploaded</th>
                  <th className="py-2 text-right">Generated Amt</th>
                  <th className="py-2 text-right">Uploaded Amt</th>
                  <th className="py-2 text-right">Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border text-[14px]">
                {manualBills.map((b) => {
                  const diff = b.generatedAmount - b.uploadedAmount;
                  return (
                    <tr key={b.id}>
                      <td className="py-2.5 text-[13px] font-semibold">
                        {b.brand.replace(" Bills", "")}
                      </td>
                      <td className="py-2.5 text-center tabular-nums">
                        {b.generatedCount} / {b.uploadedCount}
                      </td>
                      <td className="py-2.5 text-right tabular-nums">
                        {formatINR(b.generatedAmount)}
                      </td>
                      <td className="py-2.5 text-right tabular-nums">
                        {formatINR(b.uploadedAmount)}
                      </td>
                      <td
                        className={cn(
                          "py-2.5 text-right tabular-nums font-semibold",
                          diff > 0
                            ? "text-warning-ink dark:text-warning"
                            : "text-success-ink dark:text-success"
                        )}
                      >
                        {formatINR(diff)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>

        {/* Right 5 Cols: Cash Reconciliation + Payment Account Comparison */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <Card className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold">Cash Reconciliation</h2>
              <StatusBadge
                tone={
                  recon.cashDifference === 0
                    ? "success"
                    : recon.cashDifference < 0
                      ? "danger"
                      : "warning"
                }
              >
                {cashDiffText}
              </StatusBadge>
            </div>
            <div className="flex flex-col gap-2 text-[14px]">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Opening Balance
                </span>
                <span className="font-semibold tabular-nums">
                  {formatINR(record.openingBalance)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Cash Received
                </span>
                <span className="font-semibold tabular-nums">
                  +{formatINR(recon.cashReceived)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Cash Expenses &amp; Deposits
                </span>
                <span className="font-semibold tabular-nums">
                  -{formatINR(recon.cashExpensesAndDeposits)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-border dark:border-dark-border">
                <span className="font-semibold">Expected Cash</span>
                <span className="font-semibold tabular-nums">
                  {formatINR(recon.expectedCash)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Actual Cash Counted</span>
                <span className="font-semibold tabular-nums">
                  {formatINR(recon.actualCash)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Difference</span>
                <span
                  className={cn(
                    "font-semibold tabular-nums",
                    recon.cashDifference < 0
                      ? "text-danger-ink dark:text-danger"
                      : recon.cashDifference > 0
                        ? "text-warning-ink dark:text-warning"
                        : "text-success-ink dark:text-success"
                  )}
                >
                  {formatSignedINR(recon.cashDifference, { showPlus: true })}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-5 flex flex-col gap-2.5">
            <h2 className="text-[18px] font-semibold mb-1">
              Payment Account Reconciliation
            </h2>
            <AccountReconRow
              name="Paytm (63585267 + HRZ572)"
              badge={`${formatINR(channels.paytm)} • Balanced`}
              tone="success"
            />
            <AccountReconRow
              name="Razorpay (96185191 + HTE066)"
              badge={`${formatINR(channels.razorpay)} • Balanced`}
              tone="success"
            />
            <AccountReconRow
              name="HDFC 90968"
              badge={`${formatINR(channels.hdfc)} • Balanced`}
              tone="success"
            />
            <AccountReconRow
              name="Cash"
              badge={cashDiffText}
              tone={
                recon.cashDifference === 0
                  ? "success"
                  : recon.cashDifference < 0
                    ? "danger"
                    : "warning"
              }
            />
          </Card>
        </div>
      </section>

      {/* Mobile Expandable Accordion Sections */}
      <section className="flex md:hidden flex-col gap-2.5">
        <AccordionCard
          title="Cash Reconciliation"
          badge={<StatusBadge tone={recon.cashDifference === 0 ? "success" : "danger"}>{cashDiffText}</StatusBadge>}
          open={openSections.cash}
          onToggle={() => toggleSection("cash")}
        >
          <div className="flex flex-col gap-1.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Opening Balance
              </span>
              <span className="font-semibold tabular-nums">
                {formatINR(record.openingBalance)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Cash Received
              </span>
              <span className="font-semibold tabular-nums">
                +{formatINR(recon.cashReceived)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Cash Expenses &amp; Deposits
              </span>
              <span className="font-semibold tabular-nums">
                -{formatINR(recon.cashExpensesAndDeposits)}
              </span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-light-border dark:border-dark-border">
              <span className="font-semibold">Expected Cash</span>
              <span className="font-semibold tabular-nums">
                {formatINR(recon.expectedCash)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Actual Cash Counted</span>
              <span className="font-semibold tabular-nums">
                {formatINR(recon.actualCash)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Difference</span>
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  recon.cashDifference < 0
                    ? "text-danger-ink dark:text-danger"
                    : "text-success-ink dark:text-success"
                )}
              >
                {formatSignedINR(recon.cashDifference, { showPlus: true })}
              </span>
            </div>
          </div>
        </AccordionCard>

        <AccordionCard
          title="Manual Bill Reconciliation"
          badge={<StatusBadge tone={toneForStatus(recon.manualBillStatus)}>{recon.manualBillStatus}</StatusBadge>}
          open={openSections.manual}
          onToggle={() => toggleSection("manual")}
        >
          <div className="flex flex-col gap-2.5 text-[13px]">
            {manualBills.map((b) => {
              const diff = b.generatedAmount - b.uploadedAmount;
              return (
                <div key={b.id} className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {b.brand.replace(" Bills", "")} ({b.generatedCount} /{" "}
                      {b.uploadedCount} uploaded)
                    </p>
                    <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      Gen {formatINR(b.generatedAmount)} • Up{" "}
                      {formatINR(b.uploadedAmount)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "font-semibold tabular-nums",
                      diff > 0
                        ? "text-warning-ink dark:text-warning"
                        : "text-success-ink dark:text-success"
                    )}
                  >
                    {formatINR(diff)} diff
                  </span>
                </div>
              );
            })}
          </div>
        </AccordionCard>

        <AccordionCard
          title="Sales Reconciliation"
          badge={<StatusBadge tone={toneForStatus(recon.salesStatus)}>{recon.salesStatus}</StatusBadge>}
          open={openSections.sales}
          onToggle={() => toggleSection("sales")}
        >
          <div className="flex flex-col gap-1.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Killer Sales (POS)
              </span>
              <span className="font-semibold tabular-nums">
                {formatINR(record.killerSales)} • ₹0 diff
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Jockey Sales (POS)
              </span>
              <span className="font-semibold tabular-nums">
                {formatINR(record.jockeySales)} • ₹0 diff
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Manual Sales
              </span>
              <span className="font-semibold tabular-nums">
                {formatINR(record.killerManualSales + record.jockeyManualSales)} • ₹0 diff
              </span>
            </div>
          </div>
        </AccordionCard>

        <AccordionCard
          title="Payment Accounts"
          badge={<StatusBadge tone="success">3 / 4 Matched</StatusBadge>}
          open={openSections.accounts}
          onToggle={() => toggleSection("accounts")}
        >
          <div className="flex flex-col gap-1.5 text-[13px]">
            <div className="flex justify-between">
              <span>Paytm (63585267 + HRZ572)</span>
              <span className="text-success-ink dark:text-success font-semibold tabular-nums">
                {formatINR(channels.paytm)} • Balanced
              </span>
            </div>
            <div className="flex justify-between">
              <span>Razorpay (96185191 + HTE066)</span>
              <span className="text-success-ink dark:text-success font-semibold tabular-nums">
                {formatINR(channels.razorpay)} • Balanced
              </span>
            </div>
            <div className="flex justify-between">
              <span>HDFC 90968</span>
              <span className="text-success-ink dark:text-success font-semibold tabular-nums">
                {formatINR(channels.hdfc)} • Balanced
              </span>
            </div>
            <div className="flex justify-between">
              <span>Cash</span>
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  recon.cashDifference < 0
                    ? "text-danger-ink dark:text-danger"
                    : "text-success-ink dark:text-success"
                )}
              >
                {cashDiffText}
              </span>
            </div>
          </div>
        </AccordionCard>
      </section>
    </>
  );
}

function AccountReconRow({
  name,
  badge,
  tone,
}: {
  name: string;
  badge: string;
  tone: BadgeTone;
}) {
  return (
    <div className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] bg-light-surface dark:bg-dark-surface-container">
      <span className="text-[13px] font-semibold">{name}</span>
      <StatusBadge tone={tone}>{badge}</StatusBadge>
    </div>
  );
}

function AccordionCard({
  title,
  badge,
  open,
  onToggle,
  children,
}: {
  title: string;
  badge: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden rounded-[12px]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full p-4 flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[15px] font-semibold">{title}</span>
          {badge}
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform duration-150 shrink-0",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-2 border-t border-light-border dark:border-dark-border">
          {children}
        </div>
      )}
    </Card>
  );
}
