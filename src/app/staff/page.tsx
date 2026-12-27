"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useBusinessStore } from "@/stores/transaction-store";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { StaffManagementSection } from "@/components/operations/staff-management-section";

export default function StaffPage() {
  const staff = useBusinessStore((s) => s.staff);

  const present = staff.filter((s) => s.attendance === "Present").length;
  const leave = staff.filter((s) => s.attendance === "Leave").length;
  const absent = staff.filter((s) => s.attendance === "Absent").length;

  return (
    <>
      <section className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] md:text-[28px] font-semibold leading-7 md:leading-[34px] tracking-[-0.4px] md:tracking-[-0.5px]">
            Staff
          </h1>
          <p className="text-[12px] md:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Store #01 team roster, attendance, and check-in tracking.
          </p>
        </div>
        <Link
          href="/operations"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:border-light-border-strong dark:hover:border-dark-border-strong transition-colors"
        >
          <span>Store Operations</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Team
          </span>
          <p className="text-[22px] md:text-[26px] font-semibold tabular-nums mt-1">
            {staff.length}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Present Today
            </span>
            <StatusBadge tone="success">Active</StatusBadge>
          </div>
          <p className="text-[22px] md:text-[26px] font-semibold text-success-ink dark:text-success tabular-nums mt-1">
            {present}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              On Leave
            </span>
            <StatusBadge tone="warning">Planned</StatusBadge>
          </div>
          <p className="text-[22px] md:text-[26px] font-semibold text-warning-ink dark:text-warning tabular-nums mt-1">
            {leave}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Absent
            </span>
            <StatusBadge tone="danger">Alert</StatusBadge>
          </div>
          <p className="text-[22px] md:text-[26px] font-semibold text-danger-ink dark:text-danger tabular-nums mt-1">
            {absent}
          </p>
        </Card>
      </section>

      <StaffManagementSection showSearch />
    </>
  );
}
