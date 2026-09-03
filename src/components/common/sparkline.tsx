"use client";

/**
 * Sparkline — lightweight inline area sparkline used in market rows and
 * the balance card. Built on recharts for smooth rendering.
 */

import { memo } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

export const Sparkline = memo(function Sparkline({
  data,
  positive,
  width = 96,
  height = 34,
  showGrid = false,
  className,
}: {
  data: number[];
  positive: boolean;
  width?: number;
  height?: number;
  showGrid?: boolean;
  className?: string;
}) {
  if (!data.length) return null;
  const chartData = data.map((v, i) => ({ i, v }));
  const color = positive ? "#22C55E" : "#EF4444";
  const id = `spark-${positive ? "up" : "down"}`;
  return (
    <div
      className={className}
      style={{ width, height, maxWidth: "100%" }}
      aria-hidden="true"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.32} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.6}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});
