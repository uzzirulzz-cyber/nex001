"use client";

/**
 * TradingPanel — Buy/Sell panel with order type (Market/Limit/Stop),
 * percentage shortcuts, available balance, fee estimate, validation and a
 * simulated submit. In DEMO MODE no order is ever executed on an exchange —
 * submitting only records a demo activity entry and confirms via toast.
 */

import { useMemo, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DemoBadge } from "@/components/common/ui-bits";
import { useMarketStore } from "@/stores/market-store";
import { useWalletStore } from "@/stores/wallet-store";
import { tradingService } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { formatUsd, formatPrice } from "@/lib/format";
import type { OrderSide, OrderType } from "@/types";
import { cn } from "@/lib/utils";

const FEE_RATE = 0.001; // 0.1% demo taker fee
const ORDER_TYPES: OrderType[] = ["market", "limit", "stop"];

export function TradingPanel({
  symbol,
  price,
  onPriceFromBook,
}: {
  symbol: string;
  price: number;
  onPriceFromBook?: number;
}) {
  const { assets } = useMarketStore();
  const asset = assets.find((a) => a.symbol === symbol) ?? assets[0];
  const { walletAssets, addTransaction } = useWalletStore();
  const { toast } = useToast();

  const [side, setSide] = useState<OrderSide>("buy");
  const [orderType, setOrderType] = useState<OrderType>("market");
  const [amount, setAmount] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [stopPrice, setStopPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lastConfirm, setLastConfirm] = useState<string | null>(null);

  const effectivePrice = useMemo(() => {
    const custom =
      orderType === "market"
        ? price
        : orderType === "limit"
          ? parseFloat(limitPrice) || price
          : parseFloat(stopPrice) || price;
    return onPriceFromBook && orderType === "limit" && !limitPrice ? onPriceFromBook : custom;
  }, [orderType, price, limitPrice, stopPrice, onPriceFromBook]);

  const usdtBalance = walletAssets.find((w) => w.symbol === "USDT")?.balance ?? 0;
  const assetBalance = walletAssets.find((w) => w.symbol === symbol)?.balance ?? 0;
  const available = side === "buy" ? usdtBalance : assetBalance;

  const numericAmount = parseFloat(amount);
  const total = numericAmount ? numericAmount * effectivePrice : 0;
  const fee = total * FEE_RATE;

  const validation = useMemo(() => {
    if (!amount) return null;
    if (isNaN(numericAmount) || numericAmount <= 0) return "Enter a valid amount";
    if (orderType !== "market" && orderType === "limit" && !limitPrice)
      return "Enter a limit price";
    if (orderType === "stop" && !stopPrice) return "Enter a stop price";
    if (side === "buy" && total + fee > usdtBalance)
      return `Insufficient USDT balance (demo) — ${formatUsd(usdtBalance)} available`;
    if (side === "sell" && numericAmount > assetBalance)
      return `Insufficient ${symbol} balance (demo) — ${assetBalance.toFixed(4)} available`;
    return null;
  }, [amount, numericAmount, total, fee, side, usdtBalance, assetBalance, symbol, orderType, limitPrice, stopPrice]);

  const canSubmit = !!amount && !validation && !submitting;

  function setPercent(pct: number) {
    if (side === "buy") {
      const spend = (usdtBalance * pct) / 100 / (1 + FEE_RATE);
      setAmount((spend / effectivePrice).toFixed(5));
    } else {
      setAmount(((assetBalance * pct) / 100).toFixed(5));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setLastConfirm(null);
    try {
      const result = await tradingService.placeOrder({
        symbol,
        side,
        orderType,
        amount: numericAmount,
        price: effectivePrice,
        total,
      });
      if (result.tx) addTransaction(result.tx);
      setLastConfirm(result.message);
      toast({
        title: side === "buy" ? "Demo buy recorded" : "Demo sell recorded",
        description: `${numericAmount} ${symbol} @ ${formatPrice(effectivePrice)} — simulated, no funds moved.`,
      });
      setAmount("");
      setLimitPrice("");
      setStopPrice("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel flex h-full flex-col rounded-3xl"
      aria-label={`${side} ${symbol} order panel`}
    >
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <h3 className="text-sm font-semibold text-white">Place Order</h3>
        <DemoBadge compact />
      </div>

      <div className="space-y-4 p-4">
        {/* Buy/Sell toggle */}
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Order side">
          <button
            type="button"
            onClick={() => setSide("buy")}
            className={cn(
              "rounded-xl py-2.5 text-sm font-bold transition-all",
              side === "buy"
                ? "bg-[#00D09C]/16 text-[#00E5B0] ring-1 ring-[#00D09C]/40 shadow-[0_0_20px_rgba(34,197,94,0.15)]"
                : "bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06]"
            )}
            aria-pressed={side === "buy"}
          >
            Buy
          </button>
          <button
            type="button"
            onClick={() => setSide("sell")}
            className={cn(
              "rounded-xl py-2.5 text-sm font-bold transition-all",
              side === "sell"
                ? "bg-[#FF4757]/16 text-[#FF6B7A] ring-1 ring-[#FF4757]/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]"
                : "bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06]"
            )}
            aria-pressed={side === "sell"}
          >
            Sell
          </button>
        </div>

        {/* Order type */}
        <div className="flex gap-1.5" role="group" aria-label="Order type">
          {ORDER_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setOrderType(t)}
              className={cn(
                "flex-1 rounded-lg py-1.5 text-[11px] font-bold uppercase tracking-wide transition-colors",
                orderType === t
                  ? "bg-[#6C5CE7]/16 text-[#C9C1FF]"
                  : "text-muted-foreground hover:bg-white/[0.05] hover:text-slate-200"
              )}
              aria-pressed={orderType === t}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Price */}
        <div className="space-y-1.5">
          <Label className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Price (USDT)
            {orderType === "market" && <span className="text-[10px] normal-case tracking-normal text-[#74B9FF]">Market price</span>}
          </Label>
          {orderType === "market" ? (
            <div className="flex h-10 items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 text-sm tabular-nums">
              <span className="text-white">{formatPrice(effectivePrice)}</span>
              <span className="text-[10px] text-muted-foreground">≈ live</span>
            </div>
          ) : (
            <Input
              inputMode="decimal"
              placeholder={orderType === "limit" ? "Limit price" : "Stop price"}
              value={orderType === "limit" ? limitPrice : stopPrice}
              onChange={(e) =>
                (orderType === "limit" ? setLimitPrice : setStopPrice)(
                  e.target.value.replace(/[^0-9.]/g, "")
                )
              }
              className="h-10 rounded-xl border-white/[0.08] bg-white/[0.03] text-right tabular-nums"
              aria-label={`${orderType} price in USDT`}
            />
          )}
        </div>

        {/* Amount + percent shortcuts */}
        <div className="space-y-1.5">
          <Label className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Amount ({symbol})
            <span className="normal-case tracking-normal">
              Avail: {side === "buy" ? formatUsd(available) : `${available.toFixed(4)} ${symbol}`}
            </span>
          </Label>
          <Input
            inputMode="decimal"
            placeholder={`Amount in ${symbol}`}
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
            className="h-10 rounded-xl border-white/[0.08] bg-white/[0.03] text-right tabular-nums"
            aria-label={`Amount in ${symbol}`}
            aria-invalid={!!validation}
          />
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Percentage of available balance">
            {[25, 50, 75, 100].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPercent(p)}
                className="rounded-lg border border-white/[0.07] bg-white/[0.02] py-1 text-[10px] font-bold text-muted-foreground transition-colors hover:border-[#8B7CF7]/35 hover:text-[#C9C1FF]"
              >
                {p}%
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs">
          <div className="flex justify-between text-muted-foreground">
            <span>Estimated total</span>
            <span className="tabular-nums text-white">{formatUsd(total)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Fee (0.10%)</span>
            <span className="tabular-nums text-slate-300">{formatUsd(fee)}</span>
          </div>
          <div className="flex justify-between border-t border-white/[0.06] pt-1.5 font-semibold text-muted-foreground">
            <span>Total incl. fee</span>
            <span className="tabular-nums text-[#C9C1FF]">{formatUsd(total + fee)}</span>
          </div>
        </div>

        {/* Validation */}
        {validation && (
          <p role="alert" className="rounded-lg bg-[#FF4757]/10 px-3 py-2 text-[11px] font-medium text-[#FF9AA4]">
            {validation}
          </p>
        )}
        {lastConfirm && (
          <p className="flex items-start gap-2 rounded-lg bg-[#00D09C]/10 px-3 py-2 text-[11px] leading-relaxed text-[#86EFAC]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {lastConfirm}
          </p>
        )}

        <Button
          type="submit"
          disabled={!canSubmit}
          className={cn(
            "h-11 w-full rounded-xl text-sm font-bold text-white transition-all active:scale-[0.99]",
            side === "buy"
              ? "bg-gradient-to-r from-[#16A34A] to-[#00D09C] shadow-[0_0_24px_rgba(34,197,94,0.3)]"
              : "bg-gradient-to-r from-[#DC2626] to-[#FF4757] shadow-[0_0_24px_rgba(239,68,68,0.3)]"
          )}
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Placing demo order…
            </>
          ) : (
            `${side === "buy" ? "Buy" : "Sell"} ${symbol}`
          )}
        </Button>

        <p className="text-center text-[10px] leading-relaxed text-muted-foreground">
          Demo Trading — this action simulates an order in the interface only.
          No order is executed on any exchange.
        </p>
      </div>
    </form>
  );
}
