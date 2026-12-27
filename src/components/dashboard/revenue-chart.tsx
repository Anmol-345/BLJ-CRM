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

// Geist palette (mirrors --geist-chart-* in globals.css). Recharts sets SVG
// presentation attributes, which cannot resolve CSS variables.
const GEIST_LIGHT = {
  killer: "#0070f7", // blue-700
  jockey: "#00a694", // teal-700
  grid: "#ebebeb", // gray-400
  tick: "#4d4d4d", // gray-900
  cursor: "rgba(0, 0, 0, 0.05)", // gray-alpha-100
};

const GEIST_DARK = {
  killer: "#0071f6",
  jockey: "#00a794",
  grid: "#2e2e2e",
  tick: "#a1a1a1",
  cursor: "rgba(255, 255, 255, 0.07)",
};

interface RevenueChartProps {
  points: RevenueChartPoint[];
}

export function RevenueChart({ points }: RevenueChartProps) {
  const themeMode = useUiStore((s) => s.themeMode);
  const c = themeMode === "dark" ? GEIST_DARK : GEIST_LIGHT;

  return (
    <div className="w-full h-44 md:h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={points}
          margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
          barGap={4}
        >
          <CartesianGrid
            vertical={false}
            stroke={c.grid}
            strokeDasharray="3 3"
          />
          <XAxis
            dataKey="label"
            axisLine={{ stroke: c.grid }}
            tickLine={false}
            tick={{
              fill: c.tick,
              fontSize: 12,
            }}
          />
          <Tooltip
            cursor={{
              fill: c.cursor,
            }}
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              return (
                <div className="rounded-[8px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border px-3 py-2 shadow-lg text-[12px]">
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
            fill={c.killer}
            radius={0}
            maxBarSize={14}
          />
          <Bar
            dataKey="jockey"
            name="Jockey Sales"
            fill={c.jockey}
            radius={0}
            maxBarSize={14}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
