"use client";

/**
 * StatisticsView — performance dashboard: trading volume bar chart with
 * Daily/Weekly/Monthly/Yearly tabs, stat cards and an interactive asset
 * allocation donut. All values are DEMO/SAMPLE data.
 */

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftRight,
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { statisticsService } from "@/services/api";
import { buildAllocation } from "@/lib/mock-data";
import { buildBalanceSummary } from "@/lib/mock-data";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DemoBadge, ChangeBadge, SectionHeader, SkeletonBlock } from "@/components/common/ui-bits";
import { formatUsd, formatVolume } from "@/lib/format";
import { cn } from "@/lib/utils";

const PERIODS = ["daily", "weekly", "monthly", "yearly"] as const;
type Period = (typeof PERIODS)[number];

export function StatisticsView() {
  const [period, setPeriod] = useState<Period>("weekly");
  const [activeSlice, setActiveSlice] = useState<number | null>(null);

  const { data: series, isLoading } = useQuery({
    queryKey: ["stats", period],
    queryFn: () => statisticsService.getSeries(period),
    staleTime: 120_000,
  });

  const { data: stats } = useQuery({
    queryKey: ["stats-overview"],
    queryFn: () => statisticsService.getStats(),
    staleTime: 120_000,
  });

  const allocation = buildAllocation();
  const balance = buildBalanceSummary();
  const totalValue = allocation.reduce((s, a) => s + a.value, 0);
  const activeSliceData = activeSlice != null ? allocation[activeSlice] : null;

  const statCards = [
    {
      label: "Total Trades",
      value: stats ? `${stats.totalTrades}` : "—",
      icon: ArrowLeftRight,
      tint: "#4F46FF",
      note: "sample count",
    },
    {
      label: "Success Rate",
      value: stats ? `${stats.successRate.toFixed(1)}%` : "—",
      icon: Trophy,
      tint: "#22C55E",
      note: "demo metric",
    },
    {
      label: "Portfolio Change",
      value: stats ? `+${stats.portfolioChange.toFixed(1)}%` : "—",
      icon: TrendingUp,
      tint: "#06B6D4",
      note: "sample data",
    },
    {
      label: "Trading Volume",
      value: stats ? formatUsd(stats.tradingVolume) : "—",
      icon: BarChart3,
      tint: "#8B5CF6",
      note: "demo total",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Statistics</h2>
          <p className="text-xs text-muted-foreground">Performance overview — sample data</p>
        </div>
        <DemoBadge />
      </div>

      {/* Stat cards */}
      <section aria-label="Key statistics" className="animate-fade-up grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="glass-panel glass-card-hover rounded-3xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {card.label}
              </p>
              <span
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{ background: `${card.tint}1F`, color: card.tint }}
              >
                <card.icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2 text-xl font-bold tabular-nums text-white sm:text-2xl">
              {card.value}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground/70">
              {card.note}
            </p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-5">
        {/* Trading volume chart */}
        <section
          aria-label="Trading volume chart"
          className="glass-panel animate-fade-up-stagger-1 rounded-3xl p-4 sm:p-5 lg:col-span-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Trading Volume</h3>
              <div className="mt-1 flex items-center gap-2.5">
                <p className="text-xl font-bold tabular-nums text-white">
                  {stats ? formatUsd(stats.tradingVolume) : "—"}
                </p>
                <ChangeBadge value={15.6} size="sm" />
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">+15.6% vs last week · demo data</p>
            </div>
            <div
              className="flex gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1"
              role="group"
              aria-label="Statistics period"
            >
              {PERIODS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-[11px] font-bold capitalize transition-colors",
                    period === p
                      ? "bg-[#4F46FF]/20 text-[#C7D2FE]"
                      : "text-muted-foreground hover:text-slate-200"
                  )}
                  aria-pressed={period === p}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 h-64 sm:h-72">
            {isLoading || !series ? (
              <div className="flex h-full items-center gap-3">
                <SkeletonBlock className="h-full flex-1" />
                <SkeletonBlock className="h-4/5 w-8" />
                <SkeletonBlock className="h-3/5 w-8" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ top: 8, right: 0, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366F1" />
                      <stop offset="100%" stopColor="#4F46FF" stopOpacity="0.35" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => formatVolume(v).replace("$", "")}
                    width={54}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(99,102,241,0.08)" }}
                    content={({ active, payload, label }) =>
                      active && payload?.length ? (
                        <div className="glass-panel-strong rounded-xl px-3 py-2 text-xs">
                          <p className="font-semibold text-white">{label}</p>
                          <p className="mt-1 tabular-nums text-[#C7D2FE]">
                            Volume {formatUsd(payload[0].value as number)}
                          </p>
                          <p className="text-muted-foreground">
                            {payload[0].payload.trades} demo trades
                          </p>
                        </div>
                      ) : null
                    }
                  />
                  <Bar
                    dataKey="volume"
                    fill="url(#barGrad)"
                    radius={[6, 6, 2, 2]}
                    maxBarSize={44}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Asset allocation donut */}
        <section
          aria-label="Asset allocation"
          className="glass-panel animate-fade-up-stagger-2 rounded-3xl p-4 sm:p-5 lg:col-span-2"
        >
          <SectionHeader
            title="Asset Allocation"
            subtitle="Hover to inspect"
            action={
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4F46FF]/12 text-[#A5B4FC]">
                <PieIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            }
          />

          <div className="relative mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocation}
                  dataKey="percent"
                  nameKey="symbol"
                  innerRadius="68%"
                  outerRadius="88%"
                  paddingAngle={3}
                  stroke="none"
                  onMouseEnter={(_, i) => setActiveSlice(i)}
                  onMouseLeave={() => setActiveSlice(null)}
                >
                  {allocation.map((slice, i) => (
                    <Cell
                      key={slice.symbol}
                      fill={slice.color}
                      opacity={activeSlice == null || activeSlice === i ? 1 : 0.35}
                      style={{
                        filter:
                          activeSlice === i
                            ? `drop-shadow(0 0 10px ${slice.color}88)`
                            : undefined,
                        transition: "opacity 0.25s, filter 0.25s",
                        cursor: "pointer",
                      }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Center readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              {activeSliceData ? (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: activeSliceData.color }}>
                    {activeSliceData.symbol}
                  </p>
                  <p className="text-lg font-bold tabular-nums text-white">
                    {activeSliceData.percent.toFixed(1)}%
                  </p>
                  <p className="text-[11px] tabular-nums text-muted-foreground">
                    {formatUsd(activeSliceData.value)}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Total
                  </p>
                  <p className="text-xl font-bold tabular-nums text-white">
                    {formatUsd(totalValue)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">demo portfolio</p>
                </>
              )}
            </div>
          </div>

          {/* Legend */}
          <ul className="mt-4 space-y-1.5">
            {allocation.map((slice, i) => (
              <li
                key={slice.symbol}
                className="flex cursor-default items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-white/[0.03]"
                onMouseEnter={() => setActiveSlice(i)}
                onMouseLeave={() => setActiveSlice(null)}
                role="button"
                tabIndex={0}
                onFocus={() => setActiveSlice(i)}
                onBlur={() => setActiveSlice(null)}
                aria-label={`${slice.name}: ${slice.percent.toFixed(1)}%, ${formatUsd(slice.value)}`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: slice.color, boxShadow: `0 0 8px ${slice.color}66` }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-200">{slice.name}</span>
                  <span className="text-[10px] uppercase text-muted-foreground">{slice.symbol}</span>
                </span>
                <span className="tabular-nums text-muted-foreground">
                  <span className="font-semibold text-white">{slice.percent.toFixed(1)}%</span>
                  {" · "}
                  {formatUsd(slice.value)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
