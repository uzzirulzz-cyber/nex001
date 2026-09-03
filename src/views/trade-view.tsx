"use client";

/**
 * TradeView — professional exchange trading interface.
 * LEFT: price chart · CENTER: order book + recent trades · RIGHT: buy/sell panel.
 * Everything runs in DEMO mode — no real orders are executed.
 */

import { useEffect, useState } from "react";
import { ArrowLeftRight, TrendingUp } from "lucide-react";
import { PriceChart } from "@/components/trade/price-chart";
import { OrderBook } from "@/components/trade/order-book";
import { TradingPanel } from "@/components/trade/trading-panel";
import { DemoBadge, ChangeBadge } from "@/components/common/ui-bits";
import { useAppStore } from "@/stores/app-store";
import { useMarketStore } from "@/stores/market-store";
import { useWalletStore } from "@/stores/wallet-store";
import { formatPrice, formatVolume, formatRelativeTime, formatAmount } from "@/lib/format";
import { config } from "@/lib/config";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function TradeView() {
  const { tradeSymbol, navigate } = useAppStore();
  const { assets, tick } = useMarketStore();
  const { transactions } = useWalletStore();
  const [symbol, setSymbol] = useState(tradeSymbol ?? "BTC");
  const [bookPrice, setBookPrice] = useState<number | undefined>();

  // Sync local symbol with store selection (adjust state during render — React pattern)
  const [prevTradeSymbol, setPrevTradeSymbol] = useState(tradeSymbol);
  if (tradeSymbol !== prevTradeSymbol) {
    setPrevTradeSymbol(tradeSymbol);
    if (tradeSymbol) setSymbol(tradeSymbol);
  }

  useEffect(() => {
    const id = setInterval(tick, config.marketTickMs);
    return () => clearInterval(id);
  }, [tick]);

  const asset = assets.find((a) => a.symbol === symbol) ?? assets[0];
  const recentTrades = transactions
    .filter((t) => t.type === "trade")
    .slice(0, 8);

  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      {/* Pair header */}
      <section
        aria-label="Trading pair header"
        className="glass-panel animate-fade-up flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl px-4 py-3.5 sm:px-5"
      >
        <div className="flex items-center gap-3">
          <Select value={symbol} onValueChange={(v) => { setSymbol(v); setBookPrice(undefined); }}>
            <SelectTrigger
              className="h-10 w-[150px] rounded-xl border-white/[0.08] bg-white/[0.03] text-sm font-bold"
              aria-label="Select trading pair"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {assets.slice(0, 12).map((a) => (
                <SelectItem key={a.symbol} value={a.symbol}>
                  {a.symbol}/USDT
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DemoBadge compact />
        </div>

        <div>
          <p className="text-xl font-bold tabular-nums text-white sm:text-2xl">
            {formatPrice(asset.price)}
          </p>
          <div className="mt-0.5 flex items-center gap-2">
            <ChangeBadge value={asset.change24h} size="sm" />
            <span className="text-[11px] text-muted-foreground">24h</span>
          </div>
        </div>

        <div className="hidden gap-6 sm:flex">
          <Metric label="24h High" value={formatPrice(asset.high24h)} />
          <Metric label="24h Low" value={formatPrice(asset.low24h)} />
          <Metric label="24h Volume" value={formatVolume(asset.volume24h)} />
        </div>
      </section>

      {/* Main trading grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,0.9fr)_minmax(0,0.8fr)]">
        <div className="animate-fade-up-stagger-1 min-w-0">
          <PriceChart symbol={symbol} />
        </div>

        <div className="animate-fade-up-stagger-2 min-w-0 space-y-4">
          <OrderBook symbol={symbol} onSelectPrice={(p) => setBookPrice(p)} />

          {/* Recent demo trades */}
          <section aria-label="Recent demo trades" className="glass-panel rounded-3xl p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Recent Trades</h3>
              <button
                onClick={() => navigate("transactions")}
                className="text-[11px] font-semibold text-[#A5B4FC] hover:text-[#C7D2FE]"
              >
                View all
              </button>
            </div>
            <div className="mt-2 space-y-1">
              {recentTrades.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[11px] tabular-nums transition-colors hover:bg-white/[0.03]"
                >
                  <span className="flex items-center gap-1.5">
                    <ArrowLeftRight
                      className={cn("h-3 w-3", t.usdValue >= 0 ? "text-[#4ADE80]" : "text-[#F87171]")}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-muted-foreground">{t.id}</span>
                  </span>
                  <span className="text-slate-300">{formatAmount(t.amount, t.asset)}</span>
                  <span className="text-muted-foreground">{formatRelativeTime(t.date)}</span>
                </div>
              ))}
              {recentTrades.length === 0 && (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  No demo trades yet — place a simulated order.
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="animate-fade-up-stagger-3 min-w-0">
          <TradingPanel symbol={symbol} price={asset.price} onPriceFromBook={bookPrice} />
        </div>
      </div>

      <p className="pb-2 text-center text-[11px] text-muted-foreground">
        <TrendingUp className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />
        Demo Trading environment — market data, order book, balances and orders are all
        simulated. Connect an authorized backend to enable live trading.
      </p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-100">{value}</p>
    </div>
  );
}
