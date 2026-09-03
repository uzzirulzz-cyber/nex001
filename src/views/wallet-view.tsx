"use client";

/**
 * WalletView — portfolio dashboard with per-asset cards and demo-safe
 * deposit / withdraw / transfer actions. All balances are SAMPLE data.
 */

import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  ChevronRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CryptoIcon } from "@/components/common/crypto-icon";
import { ChangeBadge, DemoBadge, SectionHeader, StatusBadge } from "@/components/common/ui-bits";
import { Sparkline } from "@/components/common/sparkline";
import { DemoActionDialog } from "@/components/common/demo-action-dialog";
import { useAppStore } from "@/stores/app-store";
import { useWalletStore } from "@/stores/wallet-store";
import { useMarketStore } from "@/stores/market-store";
import { formatAmount, formatUsd, formatRelativeTime } from "@/lib/format";
import type { DemoAction } from "@/components/common/demo-action-dialog";
import { cn } from "@/lib/utils";

export function WalletView() {
  const { balanceHidden, toggleBalanceHidden, navigate } = useAppStore();
  const { walletAssets, transactions } = useWalletStore();
  const { assets: marketAssets } = useMarketStore();
  const [demoAction, setDemoAction] = useState<DemoAction | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const total = useMemo(
    () => walletAssets.reduce((s, a) => s + a.usdValue, 0),
    [walletAssets]
  );
  const change = useMemo(
    () => walletAssets.reduce((s, a) => s + (a.change24h * a.usdValue) / total, 0),
    [walletAssets, total]
  );

  function openAction(a: DemoAction) {
    setDemoAction(a);
    setDialogOpen(true);
  }

  const actions: { key: DemoAction; label: string; icon: typeof ArrowDownToLine }[] = [
    { key: "deposit", label: "Deposit", icon: ArrowDownToLine },
    { key: "withdraw", label: "Withdraw", icon: ArrowUpFromLine },
    { key: "transfer", label: "Transfer", icon: ArrowLeftRight },
  ];

  const recent = transactions.slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6">
      {/* Portfolio header */}
      <section aria-label="Wallet overview" className="glass-panel animate-fade-up relative overflow-hidden rounded-3xl p-5 sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#4F46FF]/14 blur-3xl" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-white">Wallet</h2>
              <DemoBadge compact />
            </div>
            <div className="mt-3 flex items-center gap-3">
              <p className="text-3xl font-bold tabular-nums tracking-tight text-white sm:text-4xl">
                {balanceHidden ? "••••••" : formatUsd(total)}
              </p>
              <button
                onClick={toggleBalanceHidden}
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-white"
                aria-label={balanceHidden ? "Show balances" : "Hide balances"}
              >
                {balanceHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <ChangeBadge value={change} />
              <span className="text-xs text-muted-foreground">portfolio change (24h, demo)</span>
            </div>
          </div>

          <div className="flex gap-2.5">
            {actions.map((a) => (
              <Button
                key={a.key}
                onClick={() => openAction(a.key)}
                className="h-10 gap-2 rounded-xl bg-brand-gradient px-4 text-xs font-bold text-white glow-primary transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <a.icon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{a.label}</span>
                <span className="sm:hidden">{a.label.slice(0, 3)}</span>
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Asset cards */}
      <section aria-label="Wallet assets" className="animate-fade-up-stagger-1">
        <SectionHeader
          title="Assets"
          subtitle="Sample balances — demo mode"
          action={
            <button
              onClick={() => navigate("markets")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A5B4FC] hover:text-[#C7D2FE]"
            >
              Trade markets <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          }
        />
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {walletAssets.map((asset) => {
            const market = marketAssets.find((m) => m.symbol === asset.symbol);
            return (
              <div
                key={asset.symbol}
                className="glass-panel glass-card-hover rounded-3xl p-4 sm:p-5"
              >
                <div className="flex items-center gap-3">
                  <CryptoIcon symbol={asset.symbol} size={42} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">{asset.name}</p>
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {asset.symbol}
                    </p>
                  </div>
                  <ChangeBadge value={asset.change24h} size="sm" />
                </div>

                <div className="mt-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Balance
                    </p>
                    <p className="mt-0.5 text-lg font-bold tabular-nums text-white">
                      {balanceHidden ? "••••••" : formatAmount(asset.balance, asset.symbol)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Value
                    </p>
                    <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-200">
                      {balanceHidden ? "••••••" : formatUsd(asset.usdValue)}
                    </p>
                  </div>
                </div>

                {market && (
                  <div className="mt-3">
                    <Sparkline
                      data={market.sparkline}
                      positive={market.change24h >= 0}
                      width={220}
                      height={36}
                      className="w-full"
                    />
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3 text-[11px] text-muted-foreground">
                  <span>
                    Allocation{" "}
                    <span className="font-semibold tabular-nums text-slate-300">
                      {asset.allocationPercent.toFixed(1)}%
                    </span>
                  </span>
                  <button
                    onClick={() => navigate("trade", { symbol: asset.symbol })}
                    className="font-semibold text-[#A5B4FC] transition-colors hover:text-[#C7D2FE]"
                  >
                    Trade →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent wallet activity */}
      <section aria-label="Recent wallet activity" className="glass-panel animate-fade-up-stagger-2 rounded-3xl p-4 sm:p-5">
        <SectionHeader
          title="Recent Activity"
          subtitle="Demo records"
          action={
            <button
              onClick={() => navigate("transactions")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A5B4FC] hover:text-[#C7D2FE]"
            >
              View All <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          }
        />
        <div className="mt-2 divide-y divide-white/[0.05]">
          {recent.map((tx) => (
            <div key={tx.id} className="flex items-center gap-3 py-3 hover:bg-white/[0.02] sm:px-1">
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  tx.type === "deposit"
                    ? "bg-[#22C55E]/10 text-[#4ADE80]"
                    : tx.type === "withdraw"
                      ? "bg-[#EF4444]/10 text-[#F87171]"
                      : "bg-[#4F46FF]/10 text-[#A5B4FC]"
                )}
              >
                {tx.type === "deposit" && <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />}
                {tx.type === "withdraw" && <ArrowUpFromLine className="h-4 w-4" aria-hidden="true" />}
                {tx.type === "transfer" && <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
                {tx.type === "trade" && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium capitalize text-slate-100">
                  {tx.description}
                </p>
                <p className="text-[11px] text-muted-foreground">{formatRelativeTime(tx.date)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold tabular-nums text-white">
                  {formatUsd(tx.usdValue)}
                </p>
                <StatusBadge status={tx.status} />
              </div>
            </div>
          ))}
        </div>
      </section>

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
