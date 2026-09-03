"use client";

/**
 * DashboardView — the main overview, redesigned per the reference theme:
 * profile hero (avatar ring + verified), total balance with gradient number,
 * circular quick actions, income/outcome cards, feature grid, promo card,
 * watchlist (live-simulated demo prices), top movers and recent activity.
 *
 * ⚠️ All balances, prices and records are DEMO/SAMPLE data.
 */

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpFromLine,
  ArrowUpRight,
  BadgeCheck,
  CandlestickChart,
  ChevronRight,
  Coins,
  Eye,
  EyeOff,
  LayoutGrid,
  MoreHorizontal,
  Sparkles,
  Users,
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
import { SectionHeader, DemoBadge, StatusBadge, ChangeBadge } from "@/components/common/ui-bits";
import { MarketRow } from "@/components/market/market-row";
import { Sparkline } from "@/components/common/sparkline";
import { DemoActionDialog } from "@/components/common/demo-action-dialog";
import { useAppStore } from "@/stores/app-store";
import { useAuthStore } from "@/stores/auth-store";
import { useMarketStore } from "@/stores/market-store";
import { useWalletStore } from "@/stores/wallet-store";
import { config } from "@/lib/config";
import { formatUsd, formatAmount, formatRelativeTime, formatPrice } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import type { DemoAction } from "@/components/common/demo-action-dialog";
import type { Transaction } from "@/types";
import { cn } from "@/lib/utils";

/* ---------- Profile hero card ---------- */
function ProfileCard() {
  const { user } = useAuthStore();
  return (
    <div className="glass-panel glass-card-hover relative overflow-hidden rounded-[20px] p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#6C5CE7]/18 blur-3xl"
      />
      <div className="flex items-center gap-4">
        {/* Avatar with violet ring + halo */}
        <span
          className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-base font-bold text-white ring-2 ring-[#8B7CF7]/60 shadow-[0_8px_24px_-6px_rgba(108,92,231,0.65)]"
          aria-hidden="true"
        >
          {user?.avatarInitials ?? "BX"}
          <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#00D09C] ring-2 ring-[#151A28]">
            <BadgeCheck className="h-2.5 w-2.5 text-[#0B0E17]" aria-hidden="true" />
          </span>
        </span>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Welcome back,</p>
          <h2 className="truncate text-lg font-bold tracking-tight text-white sm:text-xl">
            {user?.fullName ?? "Trader"}!
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
            <span>
              ID:{" "}
              <span className="font-mono font-semibold text-[#B8C0CE]">{user?.id}</span>
            </span>
            <span className="h-0.5 w-0.5 rounded-full bg-muted-foreground/50" aria-hidden="true" />
            {user?.verified && (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-[#00D09C]/12 px-2 py-0.5 text-[10px] font-bold text-[#00E5B0]"
                title="Demo verification status"
              >
                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                Verified
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/[0.05] pt-3.5 text-[11px] text-muted-foreground">
        <span>
          Tier: <span className="font-medium text-[#C9C1FF]">{user?.tier ?? "Basic"}</span>
        </span>
        <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/40 sm:block" />
        <span>
          Member since{" "}
          {user ? new Date(user.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "—"}
        </span>
        <span className="ml-auto hidden text-[10px] uppercase tracking-wider text-muted-foreground/70 sm:block">
          Sample profile data
        </span>
      </div>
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
  const actions: { key: DemoAction; label: string; icon: typeof ArrowDownToLine; tint: string }[] = [
    { key: "deposit", label: "Deposit", icon: ArrowDownToLine, tint: "#00D09C" },
    { key: "withdraw", label: "Withdraw", icon: ArrowUpFromLine, tint: "#FF4757" },
    { key: "transfer", label: "Transfer", icon: ArrowLeftRight, tint: "#8B7CF7" },
  ];

  return (
    <div className="glass-panel glass-card-hover relative overflow-hidden rounded-[20px] p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -bottom-20 h-52 w-52 rounded-full bg-[#6C5CE7]/12 blur-3xl"
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <p className="text-sm text-muted-foreground">Total Balance</p>
            <button
              onClick={toggleBalanceHidden}
              className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CF7]/50"
              aria-label={balanceHidden ? "Show balance" : "Hide balance"}
            >
              {balanceHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <DemoBadge compact />
          </div>
          <p className="text-number-gradient mt-2 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">
            {balanceHidden
              ? "••••••"
              : `${symbol}${displayTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </p>
          <p className="mt-1.5 text-xs tabular-nums text-muted-foreground">
            {balanceHidden ? "≈ •••••••• BTC" : `≈ ${(summary.total / 43629.2).toFixed(6)} BTC`}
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
            positive ? "bg-[#00D09C]/12 text-[#00E5B0]" : "bg-[#FF4757]/12 text-[#FF6B7A]"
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
        <Sparkline data={summary.spark} positive={positive} color="#8B7CF7" width={320} height={44} className="w-full" />
      </div>

      {/* Quick actions — circular icon buttons with halos */}
      <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
        {actions.map((a) => (
          <button
            key={a.key}
            onClick={() => onAction(a.key)}
            className="group flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] py-3 text-[11px] font-semibold text-[#B8C0CE] transition-all hover:border-[#8B7CF7]/35 hover:bg-[#6C5CE7]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CF7]/50 active:scale-95"
          >
            <span
              className="flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform group-hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${a.tint}26, ${a.tint}0D)`,
                boxShadow: `0 8px 20px -8px ${a.tint}99`,
              }}
              aria-hidden="true"
            >
              <a.icon className="h-5 w-5" style={{ color: a.tint }} />
            </span>
            {a.label}
          </button>
        ))}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="group flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] py-3 text-[11px] font-semibold text-[#B8C0CE] transition-all hover:border-[#8B7CF7]/35 hover:bg-[#6C5CE7]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CF7]/50"
              aria-label="More balance actions"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#4D9FFF]/15 shadow-[0_8px_20px_-8px_rgba(77,159,255,0.6)] transition-transform group-hover:scale-105"
                aria-hidden="true"
              >
                <MoreHorizontal className="h-5 w-5 text-[#74B9FF]" />
              </span>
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

/* ---------- Income / Outcome cards ---------- */
function IncomeOutcomeCards() {
  // Reference design values — fixed sample data (demo)
  const cards = [
    {
      label: "Income",
      value: 1860,
      change: 8.32,
      icon: ArrowDownLeft,
      color: "#00D09C",
    },
    {
      label: "Outcome",
      value: 1240,
      change: -3.21,
      icon: ArrowUpRight,
      color: "#FF4757",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="glass-panel glass-card-hover relative overflow-hidden rounded-[20px] p-4 sm:p-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl"
            style={{ background: `${c.color}1A` }}
          />
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `linear-gradient(135deg, ${c.color}2E, ${c.color}14)`,
                boxShadow: `0 8px 18px -6px ${c.color}A6`,
              }}
              aria-hidden="true"
            >
              <c.icon className="h-4 w-4" style={{ color: c.color }} />
            </span>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {c.label}
            </p>
          </div>
          <p className="mt-2.5 text-base font-bold tabular-nums text-white sm:text-xl">
            {formatUsd(c.value)}
          </p>
          <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
            <span
              className="font-bold tabular-nums"
              style={{ color: c.color }}
            >
              {c.change >= 0 ? "+" : ""}
              {c.change.toFixed(2)}%
            </span>{" "}
            vs last month · <span className="uppercase tracking-wide">demo</span>
          </p>
        </div>
      ))}
    </div>
  );
}

/* ---------- Feature grid (Spot Trading / P2P / Staking / More) ---------- */
function FeatureGrid() {
  const { navigate } = useAppStore();
  const { toast } = useToast();

  function previewToast(feature: string) {
    toast({
      title: `${feature} — demo preview`,
      description: "This area is a non-functional preview in demo mode. No real service is connected.",
    });
  }

  const features = [
    {
      title: "Spot Trading",
      subtitle: "Buy & sell assets",
      icon: CandlestickChart,
      tint: "#6C5CE7",
      onClick: () => navigate("trade"),
    },
    {
      title: "P2P Trade",
      subtitle: "Trade peer-to-peer",
      icon: Users,
      tint: "#4D9FFF",
      onClick: () => previewToast("P2P Trade"),
    },
    {
      title: "Staking",
      subtitle: "Earn rewards",
      icon: Coins,
      tint: "#00D09C",
      onClick: () => previewToast("Staking"),
    },
    {
      title: "More",
      subtitle: "Explore features",
      icon: LayoutGrid,
      tint: "#9B8CFF",
      onClick: () => navigate("markets"),
    },
  ];

  return (
    <section aria-label="Quick features" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {features.map((f) => (
        <button
          key={f.title}
          onClick={f.onClick}
          className="glass-panel glass-card-hover group flex items-center gap-3 rounded-[20px] p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CF7]/50 active:scale-[0.98]"
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
            style={{
              background: `linear-gradient(135deg, ${f.tint}2E, ${f.tint}14)`,
              boxShadow: `0 8px 18px -6px ${f.tint}A6`,
            }}
            aria-hidden="true"
          >
            <f.icon className="h-5 w-5" style={{ color: f.tint }} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{f.title}</span>
            <span className="block truncate text-[11px] text-muted-foreground">{f.subtitle}</span>
          </span>
          <ChevronRight
            className="h-4 w-4 shrink-0 text-muted-foreground/60 transition-all group-hover:translate-x-0.5 group-hover:text-[#A99CFF]"
            aria-hidden="true"
          />
        </button>
      ))}
    </section>
  );
}

/* ---------- Promo card ---------- */
function PromoCard() {
  const { navigate } = useAppStore();
  return (
    <div className="glass-card-hover relative overflow-hidden rounded-[20px] bg-promo-gradient p-6">
      <div aria-hidden="true" className="absolute inset-0 bg-grid opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-[#6C5CE7]/25 blur-3xl animate-float-slow"
      />
      {/* Isometric coin & chart illustration */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-36 w-44"
        viewBox="0 0 120 90"
        fill="none"
      >
        <defs>
          <linearGradient id="promoCoinA" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F7931A" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
          <linearGradient id="promoCoinB" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8B7CF7" />
            <stop offset="100%" stopColor="#5243CD" />
          </linearGradient>
          <linearGradient id="promoCoinC" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#74B9FF" />
            <stop offset="100%" stopColor="#4D9FFF" />
          </linearGradient>
        </defs>
        {/* floating coins */}
        <ellipse cx="78" cy="26" rx="14" ry="14" fill="url(#promoCoinB)" fillOpacity="0.9" />
        <ellipse cx="78" cy="26" rx="9" ry="9" fill="#0B0E17" fillOpacity="0.25" />
        <text x="78" y="30" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fff">B</text>
        <ellipse cx="98" cy="48" rx="11" ry="11" fill="url(#promoCoinA)" fillOpacity="0.92" />
        <ellipse cx="98" cy="48" rx="7" ry="7" fill="#0B0E17" fillOpacity="0.22" />
        <text x="98" y="51.5" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#fff">₿</text>
        <ellipse cx="60" cy="60" rx="8" ry="8" fill="url(#promoCoinC)" fillOpacity="0.85" />
        <ellipse cx="60" cy="60" rx="5" ry="5" fill="#0B0E17" fillOpacity="0.2" />
        {/* rising bars */}
        <rect x="20" y="58" width="9" height="14" rx="2.5" fill="#8B7CF7" fillOpacity="0.75" />
        <rect x="32" y="48" width="9" height="24" rx="2.5" fill="#8B7CF7" fillOpacity="0.9" />
        <rect x="44" y="38" width="9" height="34" rx="2.5" fill="#6C5CE7" />
        {/* glow dot on top */}
        <circle cx="48.5" cy="34" r="3.2" fill="#74B9FF" />
        <circle cx="48.5" cy="34" r="6" fill="#74B9FF" fillOpacity="0.25" />
        {/* floating shards */}
        <rect x="14" y="34" width="7" height="7" rx="1.5" fill="#C9C1FF" fillOpacity="0.5" transform="rotate(18 17.5 37.5)" />
        <rect x="86" y="12" width="5" height="5" rx="1.2" fill="#74B9FF" fillOpacity="0.6" transform="rotate(-14 88.5 14.5)" />
      </svg>

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B7CF7]/30 bg-[#8B7CF7]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C9C1FF]">
          <Sparkles className="h-3 w-3" aria-hidden="true" /> New
        </span>
        <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
          Trade. Exchange. <span className="text-gradient">Grow.</span>
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Join thousands exploring digital assets — manage your portfolio from
          one powerful dashboard.
        </p>
        <Button
          onClick={() => navigate("markets")}
          className="mt-4 h-10 rounded-full bg-brand-gradient px-6 text-sm font-semibold text-white glow-primary transition-transform hover:scale-[1.02] active:scale-[0.98]"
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
    <section aria-label="Watchlist" className="glass-panel rounded-[20px] p-4 sm:p-5">
      <SectionHeader
        title="Watchlist"
        subtitle="Live-simulated demo prices"
        action={
          <button
            onClick={() => setShowAll((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#A99CFF] transition-colors hover:text-[#C9C1FF]"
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
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/[0.08] py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-[#8B7CF7]/30 hover:text-slate-200"
      >
        Browse all markets <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </section>
  );
}

/* ---------- Top movers ---------- */
function TopMovers() {
  const { assets } = useMarketStore();
  const { navigate } = useAppStore();
  const movers = useMemo(
    () => [...assets].sort((a, b) => b.change24h - a.change24h).slice(0, 3),
    [assets]
  );

  return (
    <section aria-label="Top movers" className="glass-panel rounded-[20px] p-4 sm:p-5">
      <SectionHeader
        title="Top Movers"
        subtitle="Biggest 24h gains — demo data"
        action={
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00D09C]/12 text-[#00E5B0]">
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        }
      />
      <div className="mt-2 divide-y divide-white/[0.05]">
        {movers.map((asset, i) => (
          <button
            key={asset.symbol}
            onClick={() => navigate("trade", { symbol: asset.symbol })}
            className="flex w-full items-center gap-3 py-2.5 text-left transition-colors hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CF7]/50 rounded-xl px-2"
            aria-label={`Open ${asset.name} — up ${asset.change24h.toFixed(2)}% in 24 hours (demo)`}
          >
            <span className="w-5 text-center text-xs font-bold tabular-nums text-muted-foreground">
              {i + 1}
            </span>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold"
              style={{ background: `${asset.color}1F`, color: asset.color }}
              aria-hidden="true"
            >
              {asset.symbol.slice(0, 3)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{asset.name}</p>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{asset.symbol}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold tabular-nums text-white">{formatPrice(asset.price)}</p>
              <ChangeBadge value={asset.change24h} size="sm" />
            </div>
          </button>
        ))}
      </div>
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
  const TINTS: Record<Transaction["type"], string> = {
    deposit: "#00D09C",
    withdraw: "#FF4757",
    trade: "#6C5CE7",
    transfer: "#4D9FFF",
  };

  return (
    <section aria-label="Recent activity" className="glass-panel rounded-[20px] p-4 sm:p-5">
      <SectionHeader
        title="Recent Activity"
        subtitle="Demo records — sample data"
        action={
          <button
            onClick={() => navigate("transactions")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#A99CFF] transition-colors hover:text-[#C9C1FF]"
          >
            View All <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        }
      />
      <div className="mt-2 divide-y divide-white/[0.05]">
        {recent.map((tx) => {
          const Icon = ICONS[tx.type];
          const positive = tx.type === "deposit" || tx.type === "trade";
          const tint = TINTS[tx.type];
          return (
            <div
              key={tx.id}
              className="flex items-center gap-3 py-3 transition-colors hover:bg-white/[0.02] sm:px-1"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${tint}26, ${tint}0D)`,
                  boxShadow: `0 8px 18px -8px ${tint}99`,
                }}
              >
                <Icon className="h-4.5 w-4.5" style={{ color: tint }} aria-hidden="true" />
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
                    positive ? "text-[#00E5B0]" : "text-[#FF6B7A]"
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
        {/* Left column — profile, balance, flows, features, promo */}
        <div className="space-y-4 sm:space-y-6 lg:col-span-3">
          <div className="animate-fade-up">
            <ProfileCard />
          </div>
          <div className="animate-fade-up-stagger-1">
            <BalanceCard onAction={openAction} />
          </div>
          <div className="animate-fade-up-stagger-2">
            <IncomeOutcomeCards />
          </div>
          <div className="animate-fade-up-stagger-3">
            <FeatureGrid />
          </div>
          <div className="animate-fade-up-stagger-4 hidden lg:block">
            <PromoCard />
          </div>
        </div>

        {/* Right column — watchlist, movers, activity */}
        <div className="space-y-4 sm:space-y-6 lg:col-span-2">
          <div className="animate-fade-up-stagger-1">
            <Watchlist />
          </div>
          <div className="animate-fade-up-stagger-2">
            <TopMovers />
          </div>
          <div className="animate-fade-up-stagger-3">
            <RecentActivity />
          </div>
          <div className="animate-fade-up-stagger-4 lg:hidden">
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
