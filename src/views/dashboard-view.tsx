"use client";

/**
 * DashboardView — the main overview: profile card, total balance,
 * promo card, watchlist (live-simulated demo prices) and recent activity.
 *
 * ⚠️ All balances, prices and records are DEMO/SAMPLE data.
 */

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BadgeCheck,
  ChevronRight,
  Eye,
  EyeOff,
  MoreHorizontal,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SectionHeader, DemoBadge, StatusBadge } from "@/components/common/ui-bits";
import { MarketRow } from "@/components/market/market-row";
import { Sparkline } from "@/components/common/sparkline";
import { DemoActionDialog } from "@/components/common/demo-action-dialog";
import { useAppStore } from "@/stores/app-store";
import { useAuthStore } from "@/stores/auth-store";
import { useMarketStore } from "@/stores/market-store";
import { useWalletStore } from "@/stores/wallet-store";
import { config } from "@/lib/config";
import { formatUsd, formatAmount, formatRelativeTime } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import type { DemoAction } from "@/components/common/demo-action-dialog";
import type { Transaction } from "@/types";
import { cn } from "@/lib/utils";

/* ---------- Profile card ---------- */
function ProfileCard() {
  const { user } = useAuthStore();
  return (
    <div className="glass-panel glass-card-hover relative overflow-hidden rounded-3xl p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#4F46FF]/16 blur-3xl"
      />
      <p className="text-sm text-muted-foreground">Welcome back,</p>
      <div className="mt-1 flex items-center gap-2.5">
        <h2 className="truncate text-xl font-bold tracking-tight text-white sm:text-2xl">
          {user?.fullName ?? "Trader"}
        </h2>
        {user?.verified && (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-[#22C55E]/12 px-2 py-0.5 text-[10px] font-bold text-[#4ADE80]"
            title="Demo verification status"
          >
            <BadgeCheck className="h-3 w-3" aria-hidden="true" />
            Verified
          </span>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <span>
          User ID:{" "}
          <span className="font-mono text-[13px] font-semibold text-slate-200">{user?.id}</span>
        </span>
        <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/40 sm:block" />
        <span>Tier: <span className="font-medium text-[#C7D2FE]">{user?.tier ?? "Basic"}</span></span>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground/80">
        Member since {user ? new Date(user.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "—"} · Sample profile data
      </p>
    </div>
  );
}

/* ---------- Total balance card ---------- */
function BalanceCard({ onAction }: { onAction: (a: DemoAction) => void }) {
  const { balanceHidden, toggleBalanceHidden } = useAppStore();
  const { walletAssets } = useWalletStore();
  const [currency, setCurrency] = useState("USD");

  const summary = useMemo(() => {
    const total = walletAssets.reduce((s, a) => s + a.usdValue, 0);
    const change = walletAssets.reduce((s, a) => s + (a.change24h * a.usdValue) / total, 0);
    const spark = walletAssets[0]
      ? Array.from({ length: 24 }, (_, i) => {
          const noise = Math.sin(i * 1.7) * 0.004;
          return total * (1 - change / 100 + (change / 100) * (i / 23) + noise * (1 - i / 23));
        })
      : [];
    return { total, change, spark };
  }, [walletAssets]);

  const fx: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79 };
  const displayTotal = summary.total * (fx[currency] ?? 1);
  const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : "£";

  const positive = summary.change >= 0;
  const actions: { key: DemoAction; label: string; icon: typeof ArrowDownToLine }[] = [
    { key: "deposit", label: "Deposit", icon: ArrowDownToLine },
    { key: "withdraw", label: "Withdraw", icon: ArrowUpFromLine },
    { key: "transfer", label: "Transfer", icon: ArrowLeftRight },
  ];

  return (
    <div className="glass-panel glass-card-hover relative overflow-hidden rounded-3xl p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -bottom-20 h-52 w-52 rounded-full bg-[#06B6D4]/10 blur-3xl"
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <p className="text-sm text-muted-foreground">Total Balance</p>
            <button
              onClick={toggleBalanceHidden}
              className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/50"
              aria-label={balanceHidden ? "Show balance" : "Hide balance"}
            >
              {balanceHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-white sm:text-4xl">
            {balanceHidden
              ? "••••••"
              : `${symbol}${displayTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            <span className="ml-2 align-middle">
              <DemoBadge compact />
            </span>
          </p>
          <p className="mt-1.5 text-xs tabular-nums text-muted-foreground">
            {balanceHidden
              ? "≈ •••••••• BTC"
              : `≈ ${(summary.total / 43629.2).toFixed(6)} BTC`}
          </p>
        </div>
        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger
            className="h-8 w-[74px] rounded-lg border-white/[0.08] bg-white/[0.03] text-xs font-semibold"
            aria-label="Display currency"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["USD", "EUR", "GBP"].map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums",
            positive ? "bg-[#22C55E]/12 text-[#4ADE80]" : "bg-[#EF4444]/12 text-[#F87171]"
          )}
        >
          {positive ? "▲" : "▼"} {positive ? "+" : ""}
          {summary.change.toFixed(2)}% (24h)
        </span>
        <span className="text-xs tabular-nums text-muted-foreground">
          {positive ? "+" : "−"}
          {formatUsd(Math.abs(summary.total * summary.change) / 100)} today
        </span>
      </div>

      <div className="mt-3">
        <Sparkline data={summary.spark} positive={positive} width={320} height={44} className="w-full" />
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {actions.map((a) => (
          <button
            key={a.key}
            onClick={() => onAction(a.key)}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] py-3 text-xs font-semibold text-slate-200 transition-all hover:border-[#6366F1]/35 hover:bg-[#4F46FF]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/50 active:scale-95"
          >
            <a.icon className="h-4.5 w-4.5 text-[#A5B4FC]" aria-hidden="true" />
            {a.label}
          </button>
        ))}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] py-3 text-xs font-semibold text-slate-200 transition-all hover:border-[#6366F1]/35 hover:bg-[#4F46FF]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/50"
              aria-label="More balance actions"
            >
              <MoreHorizontal className="h-4.5 w-4.5 text-[#A5B4FC]" aria-hidden="true" />
              More
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="glass-panel-strong rounded-xl border-white/10">
            <DropdownMenuItem onClick={() => onAction("deposit")}>
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" /> Deposit history
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction("transfer")}>
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Recurring buys (demo)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

/* ---------- Promo card ---------- */
function PromoCard() {
  const { navigate } = useAppStore();
  return (
    <div className="glass-panel glass-card-hover relative overflow-hidden rounded-3xl p-6">
      <div aria-hidden="true" className="absolute inset-0 bg-grid opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-[#6366F1]/22 blur-3xl animate-float-slow"
      />
      {/* Abstract chart artwork */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-32 w-48 text-[#4F46FF]/35"
        viewBox="0 0 96 64"
        fill="none"
      >
        <path d="M0 52 L12 44 L24 48 L36 34 L48 40 L60 24 L72 30 L84 14 L96 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M0 52 L12 44 L24 48 L36 34 L48 40 L60 24 L72 30 L84 14 L96 18 L96 64 L0 64 Z" fill="currentColor" fillOpacity="0.12" />
        <circle cx="84" cy="14" r="3" fill="#06B6D4" />
      </svg>

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A5B4FC]">
          <Sparkles className="h-3 w-3" aria-hidden="true" /> New
        </span>
        <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
          Trade. Exchange. <span className="text-gradient">Grow.</span>
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Explore digital assets and manage your portfolio from one powerful
          dashboard.
        </p>
        <Button
          onClick={() => navigate("markets")}
          className="mt-4 h-10 rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-white glow-primary transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Get Started
          <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/* ---------- Watchlist ---------- */
function Watchlist() {
  const { navigate } = useAppStore();
  const { assets } = useMarketStore();
  const [showAll, setShowAll] = useState(false);
  const watch = assets.filter((a) => a.favorite || showAll).slice(0, showAll ? 12 : 7);

  return (
    <section aria-label="Watchlist" className="glass-panel rounded-3xl p-4 sm:p-5">
      <SectionHeader
        title="Watchlist"
        subtitle="Live-simulated demo prices"
        action={
          <button
            onClick={() => setShowAll((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#A5B4FC] transition-colors hover:text-[#C7D2FE]"
          >
            {showAll ? "Show less" : "View All"}
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        }
      />
      <div className="mt-2 space-y-0.5">
        {watch.map((asset) => (
          <MarketRow key={asset.symbol} asset={asset} />
        ))}
      </div>
      <button
        onClick={() => navigate("markets")}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/[0.08] py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-[#6366F1]/30 hover:text-slate-200"
      >
        Browse all markets <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </section>
  );
}

/* ---------- Recent activity ---------- */
function RecentActivity() {
  const { transactions } = useWalletStore();
  const { navigate } = useAppStore();
  const recent = transactions.slice(0, 6);

  const ICONS: Record<Transaction["type"], typeof ArrowDownToLine> = {
    deposit: ArrowDownToLine,
    withdraw: ArrowUpFromLine,
    trade: Sparkles,
    transfer: ArrowLeftRight,
  };

  return (
    <section aria-label="Recent activity" className="glass-panel rounded-3xl p-4 sm:p-5">
      <SectionHeader
        title="Recent Activity"
        subtitle="Demo records — sample data"
        action={
          <button
            onClick={() => navigate("transactions")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#A5B4FC] transition-colors hover:text-[#C7D2FE]"
          >
            View All <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        }
      />
      <div className="mt-2 divide-y divide-white/[0.05]">
        {recent.map((tx) => {
          const Icon = ICONS[tx.type];
          const positive = tx.type === "deposit" || tx.type === "trade";
          return (
            <div
              key={tx.id}
              className="flex items-center gap-3 py-3 transition-colors hover:bg-white/[0.02] sm:px-1"
            >
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  positive ? "bg-[#22C55E]/10 text-[#4ADE80]" : "bg-[#EF4444]/10 text-[#F87171]"
                )}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium capitalize text-slate-100">
                  {tx.type}
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground">{tx.asset}</span>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {formatRelativeTime(tx.date)} · Demo record
                </p>
              </div>
              <div className="text-right">
                <p
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    positive ? "text-[#4ADE80]" : "text-[#F87171]"
                  )}
                >
                  {positive ? "+" : "−"}
                  {tx.type === "withdraw" && tx.asset === "BTC"
                    ? formatAmount(tx.amount, tx.asset)
                    : formatUsd(tx.usdValue)}
                </p>
                <StatusBadge status={tx.status} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Dashboard view ---------- */
export function DashboardView() {
  const { tick } = useMarketStore();
  const [demoAction, setDemoAction] = useState<DemoAction | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  // Simulated live market ticker (demo only)
  useEffect(() => {
    const id = setInterval(tick, config.marketTickMs);
    return () => clearInterval(id);
  }, [tick]);

  function openAction(a: DemoAction) {
    setDemoAction(a);
    setDialogOpen(true);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-5">
        {/* Left column — profile, balance, promo */}
        <div className="space-y-4 sm:space-y-6 lg:col-span-3">
          <div className="animate-fade-up">
            <ProfileCard />
          </div>
          <div className="animate-fade-up-stagger-1">
            <BalanceCard onAction={openAction} />
          </div>
          <div className="animate-fade-up-stagger-2 hidden lg:block">
            <PromoCard />
          </div>
        </div>

        {/* Right column — watchlist, activity */}
        <div className="space-y-4 sm:space-y-6 lg:col-span-2">
          <div className="animate-fade-up-stagger-1">
            <Watchlist />
          </div>
          <div className="animate-fade-up-stagger-2">
            <RecentActivity />
          </div>
          <div className="animate-fade-up-stagger-3 lg:hidden">
            <PromoCard />
          </div>
        </div>
      </div>

      <DemoActionDialog
        action={demoAction}
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setDemoAction(null);
        }}
      />
    </div>
  );
}
