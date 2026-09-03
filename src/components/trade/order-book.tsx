"use client";

/**
 * OrderBook — asks (red) / spread / bids (green) with cumulative depth bars.
 * Data: `marketService.getOrderBook` — DEMO/SAMPLE data, resampled from the
 * current demo price.
 */

import { useMemo, useState } from "react";
import { marketService } from "@/services/api";
import { useMarketStore } from "@/stores/market-store";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SkeletonBlock } from "@/components/common/ui-bits";

const GROUPINGS = [0.1, 1, 10];

export function OrderBook({
  symbol,
  onSelectPrice,
}: {
  symbol: string;
  onSelectPrice?: (price: number) => void;
}) {
  const { assets } = useMarketStore();
  const asset = assets.find((a) => a.symbol === symbol) ?? assets[0];
  const [grouping, setGrouping] = useState(0.1);
  const [precision, setPrecision] = useState(2);

  const { data: book, isLoading, isError, refetch } = useQuery({
    queryKey: ["orderbook", symbol, asset?.price.toFixed(0)],
    queryFn: () => marketService.getOrderBook(symbol, asset.price),
    staleTime: 8_000,
    enabled: !!asset,
  });

  const maxTotal = useMemo(
    () =>
      Math.max(
        book?.asks[0]?.total ?? 1,
        book?.bids[book.bids.length - 1]?.total ?? 1
      ),
    [book]
  );

  function fmt(price: number) {
    return price.toLocaleString("en-US", {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    });
  }

  function row(entry: { price: number; amount: number; total: number }, side: "ask" | "bid") {
    const isAsk = side === "ask";
    const depth = Math.min(100, (entry.total / maxTotal) * 100);
    return (
      <button
        key={`${side}-${entry.price}`}
        onClick={() => onSelectPrice?.(entry.price)}
        className="relative grid w-full grid-cols-[1.1fr_1fr_1fr] items-center px-3 py-[5px] text-[11px] tabular-nums transition-colors hover:bg-white/[0.04]"
        aria-label={`${isAsk ? "Ask" : "Bid"} ${fmt(entry.price)}, amount ${entry.amount.toFixed(3)}`}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-[2px] right-0 rounded-sm",
            isAsk ? "bg-[#FF4757]/12" : "bg-[#00D09C]/12"
          )}
          style={{ width: `${depth}%` }}
        />
        <span className={cn("relative text-left font-medium", isAsk ? "text-[#FF6B7A]" : "text-[#00E5B0]")}>
          {fmt(entry.price)}
        </span>
        <span className="relative text-right text-slate-300">{entry.amount.toFixed(3)}</span>
        <span className="relative text-right text-muted-foreground">
          {entry.total.toFixed(2)}
        </span>
      </button>
    );
  }

  return (
    <div className="glass-panel flex h-full flex-col rounded-3xl" aria-label={`${symbol} order book`}>
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
        <h3 className="text-sm font-semibold text-white">Order Book</h3>
        <div className="flex items-center gap-1.5">
          <select
            value={grouping}
            onChange={(e) => setGrouping(parseFloat(e.target.value))}
            className="h-6 rounded-md border border-white/[0.08] bg-[#0D1425] px-1.5 text-[10px] font-semibold text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#8B7CF7]/50"
            aria-label="Grouping"
          >
            {GROUPINGS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <select
            value={precision}
            onChange={(e) => setPrecision(parseInt(e.target.value))}
            className="h-6 rounded-md border border-white/[0.08] bg-[#0D1425] px-1.5 text-[10px] font-semibold text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#8B7CF7]/50"
            aria-label="Precision"
          >
            {[1, 2, 3].map((p) => (
              <option key={p} value={p}>0.{"".padStart(p - 1, "0")}1</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-[1.1fr_1fr_1fr] px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        <span>Price (USDT)</span>
        <span className="text-right">Amount</span>
        <span className="text-right">Total</span>
      </div>

      {isLoading || !book ? (
        <div className="space-y-1.5 px-3 pb-4">
          {isError && (
            <button onClick={() => refetch()} className="w-full py-2 text-xs text-[#FF6B7A]">
              Unable to load order book — retry
            </button>
          )}
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-5 w-full" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col justify-between">
          {/* Asks — highest first, best ask nearest the spread */}
          <div>
            {book.asks.map((e) => row(e, "ask"))}
          </div>

          {/* Spread */}
          <div className="my-1.5 flex items-center justify-between border-y border-white/[0.06] bg-white/[0.02] px-3 py-2">
            <span className="text-sm font-bold tabular-nums text-white">
              {formatPrice(book.bids[0].price + book.spread / 2)}
            </span>
            <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
              spread {book.spreadPercent.toFixed(3)}%
            </span>
          </div>

          {/* Bids */}
          <div>
            {book.bids.map((e) => row(e, "bid"))}
          </div>
        </div>
      )}

      <p className="mt-auto border-t border-white/[0.06] px-3 py-2 text-[10px] text-muted-foreground">
        Sample order book — simulated liquidity
      </p>
    </div>
  );
}
