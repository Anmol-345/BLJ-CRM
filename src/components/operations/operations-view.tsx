"use client";

import React from "react";
import { Upload } from "lucide-react";
import { formatINR } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { useBusinessStore } from "@/stores/transaction-store";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { StaffManagementSection } from "./staff-management-section";

export function OperationsView() {
  const storeInfo = useBusinessStore((s) => s.storeInfo);
  const manualBills = useBusinessStore((s) => s.manualBills);
  const markManualBillUploaded = useBusinessStore(
    (s) => s.markManualBillUploaded
  );

  const totalManualAmount = manualBills.reduce(
    (sum, b) => sum + b.generatedAmount,
    0
  );

  return (
    <>
      {/* Header */}
      <section className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px] tracking-[-0.4px] md:tracking-[-0.5px]">
            Operations
          </h1>
          <p className="text-[12px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            <span className="hidden md:inline">
              Manage your store&apos;s daily operational activities.
            </span>
            <span className="md:hidden">Sun, 27 Dec 2026</span>
          </p>
        </div>
        <StatusBadge tone="success">
          <span className="hidden md:inline">Store Open • 27 Dec 2026</span>
          <span className="md:hidden">Store Open</span>
        </StatusBadge>
      </section>

      {/* Store Operations Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Store Opening Time
          </span>
          <p className="text-[16px] md:text-[18px] font-semibold tabular-nums mt-1">
            {storeInfo.openingTime}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Closing Target
          </span>
          <p className="text-[16px] md:text-[18px] font-semibold tabular-nums mt-1">
            {storeInfo.closingTarget}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            POS Terminal Status
          </span>
          <p className="text-[16px] md:text-[18px] font-semibold text-success-ink dark:text-success mt-1">
            {storeInfo.onlineTerminals} / {storeInfo.totalTerminals} Online
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Drawer Seal ID
          </span>
          <p className="text-[16px] md:text-[18px] font-semibold tabular-nums mt-1">
            {storeInfo.drawerSealId}
          </p>
        </Card>
      </section>

      {/* Staff Management */}
      <StaffManagementSection />

      {/* Manual Bills */}
      <section className="flex flex-col gap-3">
        {/* Desktop Table */}
        <Card className="hidden md:flex p-5 flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold">Manual Bills</h2>
            <span className="text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Total: {formatINR(totalManualAmount)}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2">Brand</th>
                  <th className="py-2">Generated Bill #s</th>
                  <th className="py-2">Uploaded Bill #s</th>
                  <th className="py-2 text-right">Generated Amount</th>
                  <th className="py-2 text-right">Uploaded Amount</th>
                  <th className="py-2 text-right">Verification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border text-[14px]">
                {manualBills.map((b) => {
                  const pending = b.generatedCount - b.uploadedCount;
                  return (
                    <tr key={b.id}>
                      <td className="py-3 text-[13px] font-semibold">
                        {b.brand}
                      </td>
                      <td className="py-3 tabular-nums">
                        {b.generatedBillsRange}
                      </td>
                      <td className="py-3 tabular-nums">
                        {b.uploadedBillsRange}
                      </td>
                      <td className="py-3 text-right font-semibold tabular-nums">
                        {formatINR(b.generatedAmount)}
                      </td>
                      <td
                        className={cn(
                          "py-3 text-right font-semibold tabular-nums",
                          pending > 0
                            ? "text-warning-ink dark:text-warning"
                            : "text-success-ink dark:text-success"
                        )}
                      >
                        {formatINR(b.uploadedAmount)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <StatusBadge
                            tone={pending > 0 ? "warning" : "success"}
                          >
                            {pending > 0
                              ? `${pending} Pending Upload`
                              : "All Uploaded"}
                          </StatusBadge>
                          {pending > 0 && (
                            <button
                              type="button"
                              onClick={() => markManualBillUploaded(b.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary text-[11px] font-semibold hover:opacity-90 cursor-pointer"
                            >
                              <Upload className="w-3 h-3" />
                              Verify
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Mobile Cards */}
        <div className="flex md:hidden flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Manual Bills</h2>
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {formatINR(totalManualAmount)}
            </span>
          </div>
          {manualBills.map((b) => {
            const pending = b.generatedCount - b.uploadedCount;
            return (
              <Card
                key={b.id}
                className="p-3.5 rounded-[12px] flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold">{b.brand}</span>
                  <StatusBadge tone={pending > 0 ? "warning" : "success"}>
                    {pending > 0 ? `${pending} Pending Upload` : "All Uploaded"}
                  </StatusBadge>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Generated: {b.generatedBillsRange}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(b.generatedAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Uploaded: {b.uploadedBillsRange}
                  </span>
                  <span
                    className={cn(
                      "font-semibold tabular-nums",
                      pending > 0
                        ? "text-warning-ink dark:text-warning"
                        : "text-success-ink dark:text-success"
                    )}
                  >
                    {formatINR(b.uploadedAmount)}
                  </span>
                </div>
                {pending > 0 && (
                  <button
                    type="button"
                    onClick={() => markManualBillUploaded(b.id)}
                    className="self-end mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-light-primary dark:text-dark-primary cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Mark Uploaded
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </>
  );
}
