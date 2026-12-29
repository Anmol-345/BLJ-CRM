"use client";

import React from "react";
import { History } from "lucide-react";
import type { AuditLogEntry } from "@/models/admin";
import { Card } from "@/components/ui/card";

interface AuditHistoryPanelProps {
  logs: AuditLogEntry[];
  title?: string;
  limit?: number;
}

export function AuditHistoryPanel({
  logs,
  title = "Audit Trail",
  limit = 10,
}: AuditHistoryPanelProps) {
  const visible = logs.slice(0, limit);

  return (
    <Card className="p-4 md:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[8px] bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {title}
            </h3>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Immutable action log for reconciliation & financial controls
            </p>
          </div>
        </div>
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {logs.length} event{logs.length === 1 ? "" : "s"}
        </span>
      </div>

      {visible.length === 0 ? (
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant py-3">
          No audit actions recorded yet.
        </p>
      ) : (
        <div className="divide-y divide-light-border dark:divide-dark-border">
          {visible.map((log) => (
            <div
              key={log.id}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {log.action}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {log.actor}
                  </span>
                </div>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {log.oldValue} → <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">{log.newValue}</span>
                  {" · "}
                  {log.reason}
                </p>
              </div>
              <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                {log.timestamp.replace("T", " ").slice(0, 16)}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
