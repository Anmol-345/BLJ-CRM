"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import type { RevenueChartPoint } from "@/data/mock/dashboard-data";
import { formatINR } from "@/lib/currency";
import { useUiStore } from "@/stores/ui-store";

interface RevenueChartProps {
  points: RevenueChartPoint[];
}

export function RevenueChart({ points }: RevenueChartProps) {
  const themeMode = useUiStore((s) => s.themeMode);
  const isDark = themeMode === "dark";

  return (
    <div className="w-full h-44 md:h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={points}
          margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
          barGap={4}
        >
          <defs>
            <linearGradient id="killerBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8975D5" />
              <stop offset="100%" stopColor="#634FAC" />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke={isDark ? "#2E2B3E" : "#EEEAF5"}
            strokeDasharray="3 3"
          />
          <XAxis
            dataKey="label"
            axisLine={{ stroke: isDark ? "#2E2B3E" : "#EEEAF5" }}
            tickLine={false}
            tick={{
              fill: isDark ? "#B4AFC4" : "#605C69",
              fontSize: 12,
            }}
          />
          <Tooltip
            cursor={{
              fill: isDark
                ? "rgba(184, 168, 240, 0.08)"
                : "rgba(137, 117, 213, 0.08)",
              radius: 8,
            }}
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              return (
                <div className="rounded-[12px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border px-3 py-2 shadow-lg text-[12px]">
                  <p className="font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                    {label}
                  </p>
                  {payload.map((entry) => (
                    <div
                      key={String(entry.dataKey)}
                      className="flex items-center justify-between gap-4 tabular-nums"
                    >
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {entry.name}:
                      </span>
                      <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {formatINR(Number(entry.value ?? 0))}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }}
          />
          <Bar
            dataKey="killer"
            name="Killer Sales"
            fill="url(#killerBarGrad)"
            radius={[6, 6, 0, 0]}
            maxBarSize={14}
          />
          <Bar
            dataKey="jockey"
            name="Jockey Sales"
            fill="#37B78A"
            radius={[6, 6, 0, 0]}
            maxBarSize={14}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
