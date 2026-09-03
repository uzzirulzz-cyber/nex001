"use client";

/**
 * MarketsView — full market dashboard: overview stats, trending/gainers/
 * losers/volume sections, searchable & sortable table (mobile: cards),
 * category filters, favorites, pagination.
 * All prices are DEMO/SAMPLE data.
 */

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownWideNarrow,
  ChevronLeft,
  ChevronRight,
  Flame,
  Search,
  Star,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CryptoIcon } from "@/components/common/crypto-icon";
import { Sparkline } from "@/components/common/sparkline";
import { ChangeBadge, SectionHeader } from "@/components/common/ui-bits";
import { MarketRow } from "@/components/market/market-row";
import { useMarketStore } from "@/stores/market-store";
import { useAppStore } from "@/stores/app-store";
import { formatPrice, formatVolume, formatPercent } from "@/lib/format";
import { config } from "@/lib/config";
import type { MarketAsset } from "@/types";
import { cn } from "@/lib/utils";

const CATEGORIES: { key: "all" | MarketAsset["category"] | "favorites"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "favorites", label: "Favorites" },
  { key: "layer1", label: "Layer 1" },
  { key: "layer2", label: "Layer 2" },
  { key: "defi", label: "DeFi" },
  { key: "meme", label: "Meme" },
  { key: "stablecoin", label: "Stablecoins" },
];

type SortKey = "name" | "price" | "change24h" | "volume24h" | "marketCap";

function StatCard({
  label,
  value,
  change,
  className,
}: {
  label: string;
  value: string;
  change?: number;
  className?: string;
}) {
  return (
    <div className={cn("glass-panel glass-card-hover rounded-2xl px-4 py-3.5", className)}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-lg font-bold tabular-nums text-white sm:text-xl">{value}</p>
      {change !== undefined && (
        <p
          className={cn(
            "mt-0.5 text-xs font-semibold tabular-nums",
            change >= 0 ? "text-[#4ADE80]" : "text-[#F87171]"
          )}
        >
          {formatPercent(change)} · 24h
        </p>
      )}
    </div>
  );
}

function HighlightStrip({ title, icon: Icon, assets }: { title: string; icon: typeof Flame; assets: MarketAsset[] }) {
  const { navigate } = useAppStore();
  return (
    <section aria-label={title} className="glass-panel rounded-3xl p-4 sm:p-5">
      <SectionHeader title={title} />
      <div className="mt-2 space-y-0.5">
        {assets.slice(0, 4).map((a) => (
          <MarketRow key={a.symbol} asset={a} showSparkline={false} />
        ))}
      </div>
      <button
        onClick={() => navigate("trade", { symbol: assets[0]?.symbol })}
        className="sr-only"
      >
        Trade {assets[0]?.symbol}
      </button>
    </section>
  );
}

export function MarketsView() {
  const { assets, tick, toggleFavorite } = useMarketStore();
  const { navigate } = useAppStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]["key"]>("all");
  const [sortKey, setSortKey] = useState<SortKey>("marketCap");
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const id = setInterval(tick, config.marketTickMs);
    return () => clearInterval(id);
  }, [tick]);

  // Debounced search
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 250);
    return () => clearTimeout(id);
  }, [query]);

  // Reset page when filters change (adjust state during render — React pattern)
  const filterKey = `${debouncedQuery}|${category}|${sortKey}|${sortAsc}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const filtered = useMemo(() => {
    let list = [...assets];
    if (category === "favorites") list = list.filter((a) => a.favorite);
    else if (category !== "all") list = list.filter((a) => a.category === category);
    if (debouncedQuery.trim()) {
      const q = debouncedQuery.trim().toLowerCase();
      list = list.filter(
        (a) => a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      const mul = sortAsc ? 1 : -1;
      switch (sortKey) {
        case "name": return a.name.localeCompare(b.name) * (sortAsc ? 1 : -1);
        case "price": return (a.price - b.price) * mul;
        case "change24h": return (a.change24h - b.change24h) * mul;
        case "volume24h": return (a.volume24h - b.volume24h) * mul;
        case "marketCap": return (a.marketCap - b.marketCap) * mul;
      }
    });
    return list;
  }, [assets, category, debouncedQuery, sortKey, sortAsc]);

  const PER_PAGE = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const totalCap = assets.reduce((s, a) => s + a.marketCap, 0);
  const totalVol = assets.reduce((s, a) => s + a.volume24h, 0);
  const btcDominance = (assets.find((a) => a.symbol === "BTC")!.marketCap / totalCap) * 100;
  const avgChange = assets.reduce((s, a) => s + a.change24h, 0) / assets.length;

  const gainers = [...assets].sort((a, b) => b.change24h - a.change24h).slice(0, 4);
  const losers = [...assets].sort((a, b) => a.change24h - b.change24h).slice(0, 4);
  const volume = [...assets].sort((a, b) => b.volume24h - a.volume24h).slice(0, 4);
  const favorites = assets.filter((a) => a.favorite);

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(key === "name");
    }
  }

  const SORT_COLS: { key: SortKey; label: string; className: string }[] = [
    { key: "name", label: "Asset", className: "text-left" },
    { key: "price", label: "Price", className: "text-right" },
    { key: "change24h", label: "24h", className: "text-right hidden sm:table-cell" },
    { key: "price", label: "24h High", className: "text-right hidden lg:table-cell" },
    { key: "price", label: "24h Low", className: "text-right hidden lg:table-cell" },
    { key: "volume24h", label: "Volume", className: "text-right hidden md:table-cell" },
    { key: "marketCap", label: "Market Cap", className: "text-right" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6">
      {/* Market overview */}
      <section aria-label="Market overview" className="animate-fade-up">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard label="Total Market Cap" value={formatVolume(totalCap)} change={avgChange} />
          <StatCard label="24h Volume" value={formatVolume(totalVol)} />
          <StatCard label="BTC Dominance" value={`${btcDominance.toFixed(1)}%`} />
          <StatCard label="Assets Listed" value={`${assets.length}`} />
        </div>
      </section>

      {/* Trending / gainers / losers / volume / favorites */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <div className="animate-fade-up-stagger-1">
          <HighlightStrip title="Trending" icon={Flame} assets={volume} />
        </div>
        <div className="animate-fade-up-stagger-1">
          <HighlightStrip title="Top Gainers" icon={TrendingUp} assets={gainers} />
        </div>
        <div className="animate-fade-up-stagger-2">
          <HighlightStrip title="Top Losers" icon={TrendingDown} assets={losers} />
        </div>
        <div className="animate-fade-up-stagger-2 lg:hidden xl:block">
          <HighlightStrip title="Volume Leaders" icon={Flame} assets={volume} />
        </div>
        <div className="animate-fade-up-stagger-3">
          <HighlightStrip title="Favorites" icon={Star} assets={favorites} />
        </div>
      </div>

      {/* Main market table */}
      <section aria-label="All markets" className="glass-panel animate-fade-up-stagger-3 rounded-3xl p-4 sm:p-5">
        <SectionHeader
          title="All Markets"
          subtitle="Sample market data — simulated feed"
          action={
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="absolute h-2 w-2 animate-ping rounded-full bg-[#22C55E]/60" />
                <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
              </span>
              Live simulation
            </span>
          }
        />

        {/* Search + filters */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              placeholder="Search by name or symbol…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 rounded-xl border-white/[0.08] bg-white/[0.03] pl-10 text-sm"
              aria-label="Search markets"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                onClick={() => setCategory(c.key)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                  category === c.key
                    ? "border-[#6366F1]/50 bg-[#4F46FF]/15 text-[#C7D2FE]"
                    : "border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-slate-200"
                )}
                aria-pressed={category === c.key}
              >
                {c.key === "favorites" && "★ "}
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop table */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] text-xs text-muted-foreground">
                {SORT_COLS.slice(0, 3).map((c) => (
                  <th key={c.label} className={cn("px-3 pb-3 font-medium", c.className)}>
                    {c.key === "name" ? c.label : <SortButton label={c.label} sortKey={c.key} active={sortKey === c.key} asc={sortAsc} onSort={toggleSort} />}
                  </th>
                ))}
                <th className="px-3 pb-3 text-right font-medium hidden lg:table-cell">24h High</th>
                <th className="px-3 pb-3 text-right font-medium hidden lg:table-cell">24h Low</th>
                <th className="px-3 pb-3 text-right font-medium hidden md:table-cell">
                  <SortButton label="Volume" sortKey="volume24h" active={sortKey === "volume24h"} asc={sortAsc} onSort={toggleSort} />
                </th>
                <th className="px-3 pb-3 text-right font-medium">
                  <SortButton label="Market Cap" sortKey="marketCap" active={sortKey === "marketCap"} asc={sortAsc} onSort={toggleSort} />
                </th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((a) => (
                <tr
                  key={a.symbol}
                  className="group cursor-pointer border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.03]"
                  onClick={() => navigate("trade", { symbol: a.symbol })}
                >
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(a.symbol);
                        }}
                        className={cn(
                          "rounded-lg p-1 transition-all hover:scale-110",
                          a.favorite ? "text-[#FBBF24]" : "text-muted-foreground/30 hover:text-muted-foreground"
                        )}
                        aria-label={a.favorite ? `Remove ${a.symbol} from favorites` : `Add ${a.symbol} to favorites`}
                      >
                        <Star className="h-3.5 w-3.5" fill={a.favorite ? "currentColor" : "none"} aria-hidden="true" />
                      </button>
                      <CryptoIcon symbol={a.symbol} size={32} />
                      <div>
                        <p className="font-medium text-white">{a.name}</p>
                        <p className="text-[11px] uppercase text-muted-foreground">{a.symbol}</p>
                      </div>
                      <Sparkline data={a.sparkline} positive={a.change24h >= 0} width={64} height={24} className="ml-3 hidden xl:block" />
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums text-white">
                    {formatPrice(a.price)}
                  </td>
                  <td className="px-3 py-3 text-right hidden sm:table-cell">
                    <ChangeBadge value={a.change24h} />
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-400 hidden lg:table-cell">
                    {formatPrice(a.high24h)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-400 hidden lg:table-cell">
                    {formatPrice(a.low24h)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-300 hidden md:table-cell">
                    {formatVolume(a.volume24h)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-300">
                    {formatVolume(a.marketCap)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="mt-2 space-y-0.5 md:hidden">
          {pageItems.map((a) => (
            <MarketRow key={a.symbol} asset={a} />
          ))}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
            <Search className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-slate-200">No markets found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try a different search term or category.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Reset filters
            </Button>
          </div>
        )}

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="mt-4 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="tabular-nums">
              Showing {Math.min((page - 1) * PER_PAGE + 1, filtered.length)}–
              {Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={cn(
                    "h-8 w-8 rounded-lg text-xs font-semibold tabular-nums transition-colors",
                    p === page
                      ? "bg-brand-gradient text-white"
                      : "text-muted-foreground hover:bg-white/[0.05] hover:text-white"
                  )}
                  aria-current={p === page ? "page" : undefined}
                >
                  {p}
                </button>
              ))}
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function SortButton({
  label,
  sortKey,
  active,
  asc,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  active: boolean;
  asc: boolean;
  onSort: (key: SortKey) => void;
}) {
  return (
    <button
      onClick={() => onSort(sortKey)}
      className={cn(
        "inline-flex items-center gap-1 transition-colors hover:text-white",
        active && "text-[#A5B4FC]"
      )}
      aria-label={`Sort by ${label}`}
    >
      {label}
      <ArrowDownWideNarrow
        className={cn(
          "h-3 w-3 transition-transform",
          active ? (asc ? "rotate-180" : "") : "opacity-30"
        )}
        aria-hidden="true"
      />
    </button>
  );
}
