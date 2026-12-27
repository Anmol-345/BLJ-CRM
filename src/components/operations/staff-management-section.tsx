"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/models/staff";
import { useBusinessStore } from "@/stores/transaction-store";
import { Card } from "@/components/ui/card";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge, type BadgeTone } from "@/components/shared/status-badge";

export function badgeToneForAttendance(status: AttendanceStatus): BadgeTone {
  switch (status) {
    case "Present":
      return "success";
    case "Leave":
      return "warning";
    case "Absent":
      return "danger";
  }
}

interface StaffManagementSectionProps {
  showSearch?: boolean;
}

export function StaffManagementSection({
  showSearch = false,
}: StaffManagementSectionProps) {
  const staff = useBusinessStore((s) => s.staff);
  const cycleStaffAttendance = useBusinessStore((s) => s.cycleStaffAttendance);

  const [filter, setFilter] = useState<"all" | AttendanceStatus>("all");
  const [search, setSearch] = useState("");

  const presentCount = staff.filter((s) => s.attendance === "Present").length;
  const leaveCount = staff.filter((s) => s.attendance === "Leave").length;
  const absentCount = staff.filter((s) => s.attendance === "Absent").length;

  const q = search.trim().toLowerCase();
  const filteredStaff = staff.filter((s) => {
    if (filter !== "all" && s.attendance !== filter) return false;
    if (
      q &&
      !s.name.toLowerCase().includes(q) &&
      !s.role.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const filterOptions: Array<{
    key: "all" | AttendanceStatus;
    label: string;
  }> = [
    { key: "all", label: `All (${staff.length})` },
    { key: "Present", label: `Present (${presentCount})` },
    { key: "Leave", label: `On Leave (${leaveCount})` },
    { key: "Absent", label: `Absent (${absentCount})` },
  ];

  return (
    <section id="staff-section" className="scroll-mt-20 flex flex-col gap-3">
      {/* Desktop Table */}
      <Card className="hidden md:flex p-5 flex-col gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-[18px] font-semibold">Staff Management</h2>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Click an attendance badge to toggle status
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            {showSearch && (
              <SearchInput
                wrapperClassName="w-56"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff or role..."
                aria-label="Search staff"
              />
            )}
            <div className="inline-flex items-center gap-1.5 flex-wrap">
              {filterOptions.map((opt) => {
                const active = filter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFilter(opt.key)}
                    className={cn(
                      "px-3 py-1 rounded-full text-[12px] font-semibold transition-colors cursor-pointer",
                      active
                        ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                        : "bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2">Employee Name</th>
                <th className="py-2">Role</th>
                <th className="py-2">Check-in Time</th>
                <th className="py-2">Attendance</th>
                <th className="py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-dark-border text-[14px]">
              {filteredStaff.map((member) => (
                <tr key={member.id}>
                  <td className="py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center text-[12px] font-semibold">
                        {member.initials}
                      </div>
                      <span className="text-[13px] font-semibold">
                        {member.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3">{member.role}</td>
                  <td className="py-3 tabular-nums">{member.checkInTime}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => cycleStaffAttendance(member.id)}
                      title="Click to cycle attendance status"
                      className="cursor-pointer"
                    >
                      <StatusBadge
                        tone={badgeToneForAttendance(member.attendance)}
                      >
                        {member.attendance}
                      </StatusBadge>
                    </button>
                  </td>
                  <td className="py-3 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {member.statusNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile Staff Attendance */}
      <div className="flex md:hidden flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">Staff Attendance</h2>
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {staff.length} Total
          </span>
        </div>
        {showSearch && (
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search staff or role..."
            aria-label="Search staff"
          />
        )}
        <div className="flex items-center gap-1.5 flex-wrap">
          {filterOptions.map((opt) => {
            const active = filter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[12px] font-semibold cursor-pointer",
                  active
                    ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border"
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-2">
          {filteredStaff.map((member) => (
            <Card
              key={member.id}
              className="p-3 rounded-[12px] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 shrink-0 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center text-[12px] font-semibold">
                  {member.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold truncate">
                    {member.name}
                  </p>
                  <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {member.role} • {member.checkInTime}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => cycleStaffAttendance(member.id)}
                className="shrink-0 cursor-pointer"
              >
                <StatusBadge tone={badgeToneForAttendance(member.attendance)}>
                  {member.attendance}
                </StatusBadge>
              </button>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
