"use client";

/**
 * MarketRow — one watchlist/market row: icon, name, symbol, price, 24h
 * change, sparkline, favorite star. Prices are DEMO/SAMPLE data.
 */

import { memo, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { CryptoIcon } from "@/components/common/crypto-icon";
import { Sparkline } from "@/components/common/sparkline";
import { formatPrice } from "@/lib/format";
import { useMarketStore } from "@/stores/market-store";
import { useAppStore } from "@/stores/app-store";
import type { MarketAsset } from "@/types";
import { cn } from "@/lib/utils";

export const MarketRow = memo(function MarketRow({
  asset,
  showSparkline = true,
  className,
}: {
  asset: MarketAsset;
  showSparkline?: boolean;
  className?: string;
}) {
  const positive = asset.change24h >= 0;
  const { navigate } = useAppStore();
  const { toggleFavorite } = useMarketStore();
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  // Adjust flash state during render when the price prop changes (React pattern).
  const [prevPrice, setPrevPrice] = useState(asset.price);
  if (asset.price !== prevPrice) {
    setPrevPrice(asset.price);
    setFlash(asset.price > prevPrice ? "up" : "down");
  }

  useEffect(() => {
    if (flash) {
      const t = setTimeout(() => setFlash(null), 700);
      return () => clearTimeout(t);
    }
  }, [flash]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate("trade", { symbol: asset.symbol })}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate("trade", { symbol: asset.symbol });
        }
      }}
      className={cn(
        "group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-transparent px-3 py-3 text-left transition-all duration-200 hover:border-white/[0.07] hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/50",
        className
      )}
      aria-label={`Open ${asset.name} (${asset.symbol}) trading — demo price ${formatPrice(asset.price)}, ${asset.change24h >= 0 ? "+" : ""}${asset.change24h.toFixed(2)}% 24h`}
    >
      <CryptoIcon symbol={asset.symbol} size={38} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white">{asset.name}</p>
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {asset.symbol}
        </p>
      </div>

      {showSparkline && (
        <Sparkline
          data={asset.sparkline}
          positive={positive}
          width={64}
          height={30}
          className="hidden shrink-0 md:block"
        />
      )}

      <div className="text-right">
        <p
          className={cn(
            "rounded-md px-1.5 py-0.5 text-sm font-semibold tabular-nums text-white transition-colors",
            flash === "up" && "price-flash-up text-[#4ADE80]",
            flash === "down" && "price-flash-down text-[#F87171]"
          )}
        >
          {formatPrice(asset.price)}
        </p>
        <p
          className={cn(
            "text-xs font-semibold tabular-nums",
            positive ? "text-[#4ADE80]" : "text-[#F87171]"
          )}
        >
          {positive ? "+" : ""}
          {asset.change24h.toFixed(2)}%
        </p>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(asset.symbol);
        }}
        className={cn(
          "rounded-lg p-1.5 transition-all hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/50",
          asset.favorite
            ? "text-[#FBBF24] drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
            : "text-muted-foreground/40 hover:text-muted-foreground"
        )}
        aria-label={asset.favorite ? `Remove ${asset.symbol} from favorites` : `Add ${asset.symbol} to favorites`}
        aria-pressed={asset.favorite}
      >
        <Star
          className="h-4 w-4"
          fill={asset.favorite ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>
    </div>
  );
});
