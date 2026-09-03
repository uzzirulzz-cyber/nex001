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
  color,
  width = 96,
  height = 34,
  showGrid = false,
  className,
}: {
  data: number[];
  positive: boolean;
  /** Optional custom stroke color (overrides trend color) */
  color?: string;
  width?: number;
  height?: number;
  showGrid?: boolean;
  className?: string;
}) {
  if (!data.length) return null;
  const chartData = data.map((v, i) => ({ i, v }));
  const stroke = color ?? (positive ? "#00D09C" : "#FF4757");
  const id = color
    ? `spark-custom-${color.replace("#", "")}`
    : `spark-${positive ? "up" : "down"}`;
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
              <stop offset="0%" stopColor={stroke} stopOpacity={0.32} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={stroke}
            strokeWidth={1.6}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});
