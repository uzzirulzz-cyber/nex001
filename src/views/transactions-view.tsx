"use client";

/**
 * TransactionsView — full transaction history with type filters, search
 * (ID / asset / type), date range, pagination and export UI.
 * All records are DEMO/SAMPLE data.
 */

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Download,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DemoBadge, EmptyState, SectionHeader, StatusBadge } from "@/components/common/ui-bits";
import { useWalletStore } from "@/stores/wallet-store";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime, formatUsd, formatAmount, shortTxId } from "@/lib/format";
import type { Transaction, TransactionType } from "@/types";
import { cn } from "@/lib/utils";

const TYPE_FILTERS: { key: TransactionType | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "deposit", label: "Deposits" },
  { key: "withdraw", label: "Withdrawals" },
  { key: "trade", label: "Trades" },
  { key: "transfer", label: "Transfers" },
];

const RANGES = [
  { key: "all", label: "All time" },
  { key: "24h", label: "Last 24 hours" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
];

const TYPE_META: Record<TransactionType, { icon: typeof ArrowDownToLine; className: string }> = {
  deposit: { icon: ArrowDownToLine, className: "bg-[#00D09C]/10 text-[#00E5B0]" },
  withdraw: { icon: ArrowUpFromLine, className: "bg-[#FF4757]/10 text-[#FF6B7A]" },
  trade: { icon: Sparkles, className: "bg-[#6C5CE7]/10 text-[#A99CFF]" },
  transfer: { icon: ArrowLeftRight, className: "bg-[#4D9FFF]/10 text-[#74B9FF]" },
};

export function TransactionsView() {
  const { transactions } = useWalletStore();
  const { toast } = useToast();
  const [type, setType] = useState<TransactionType | "all">("all");
  const [query, setQuery] = useState("");
  const [range, setRange] = useState("all");
  const [page, setPage] = useState(1);
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const id = setTimeout(() => {
      setDebounced(query);
      setPage(1);
    }, 250);
    return () => clearTimeout(id);
  }, [query]);

  const PER_PAGE = 10;

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (type !== "all") list = list.filter((t) => t.type === type);
    if (range !== "all") {
      const cutoff =
        range === "24h" ? Date.now() - 86400e3
        : range === "7d" ? Date.now() - 7 * 86400e3
        : Date.now() - 30 * 86400e3;
      list = list.filter((t) => new Date(t.date).getTime() >= cutoff);
    }
    if (debounced.trim()) {
      const q = debounced.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.asset.toLowerCase().includes(q) ||
          t.type.includes(q) ||
          t.status.includes(q)
      );
    }
    return list;
  }, [transactions, type, debounced, range]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  function resetPage() {
    setPage(1);
  }

  function exportCsv() {
    // Export UI only — generates a local CSV of the *demo* records.
    const header = "Transaction ID,Type,Asset,Amount,USD Value,Date,Status,Description";
    const rows = filtered
      .map((t) =>
        [t.id, t.type, t.asset, t.amount, t.usdValue.toFixed(2), t.date, t.status, `"${t.description}"`].join(",")
      )
      .join("\n");
    const blob = new Blob([`blockexchange-buzz-demo-transactions\n${header}\n${rows}`], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bx-demo-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Demo export ready",
      description: `${filtered.length} sample transactions exported to CSV.`,
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Transactions</h2>
          <p className="text-xs text-muted-foreground">
            Full history — {filtered.length} demo records
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <DemoBadge compact />
          <Button
            variant="outline"
            onClick={exportCsv}
            className="h-9 gap-2 rounded-xl border-white/[0.1] bg-white/[0.03] text-xs font-semibold hover:border-[#8B7CF7]/40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <section aria-label="Transaction filters" className="glass-panel animate-fade-up-stagger-1 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              placeholder="Search by transaction ID, asset, type…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                resetPage();
              }}
              className="h-10 rounded-xl border-white/[0.08] bg-white/[0.03] pl-10 text-sm"
              aria-label="Search transactions"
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
          <Select value={range} onValueChange={(v) => { setRange(v); resetPage(); }}>
            <SelectTrigger
              className="h-10 w-full rounded-xl border-white/[0.08] bg-white/[0.03] text-sm lg:w-[170px]"
              aria-label="Date range"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((r) => (
                <SelectItem key={r.key} value={r.key}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => {
                setType(f.key);
                resetPage();
              }}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                type === f.key
                  ? "border-[#8B7CF7]/50 bg-[#6C5CE7]/15 text-[#C9C1FF]"
                  : "border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-slate-200"
              )}
              aria-pressed={type === f.key}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Table (desktop) */}
      <section aria-label="Transaction history" className="glass-panel animate-fade-up-stagger-2 hidden rounded-3xl p-4 sm:p-5 md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.07] text-xs text-muted-foreground">
              <th className="px-3 pb-3 text-left font-medium">Transaction ID</th>
              <th className="px-3 pb-3 text-left font-medium">Type</th>
              <th className="px-3 pb-3 text-left font-medium">Asset</th>
              <th className="px-3 pb-3 text-right font-medium">Amount</th>
              <th className="px-3 pb-3 text-right font-medium">USD Value</th>
              <th className="px-3 pb-3 text-left font-medium">Date</th>
              <th className="px-3 pb-3 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((tx) => (
              <TxRow key={tx.id} tx={tx} />
            ))}
          </tbody>
        </table>
        {pageItems.length === 0 && (
          <div className="mt-4">
            <EmptyState
              title="No transactions found"
              message="Try different filters, or clear your search to see all demo records."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    setQuery("");
                    setType("all");
                    setRange("all");
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          </div>
        )}
        <Pagination
          page={safePage}
          totalPages={totalPages}
          total={filtered.length}
          perPage={PER_PAGE}
          onPage={setPage}
        />
      </section>

      {/* Cards (mobile) */}
      <section aria-label="Transaction history" className="animate-fade-up-stagger-2 space-y-2.5 md:hidden">
        {pageItems.map((tx) => {
          const meta = TYPE_META[tx.type];
          const Icon = meta.icon;
          return (
            <div key={tx.id} className="glass-panel rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", meta.className)}>
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-slate-100">{shortTxId(tx.id)}</p>
                    <StatusBadge status={tx.status} />
                  </div>
                  <p className="mt-0.5 text-[11px] capitalize text-muted-foreground">
                    {tx.type} · {tx.asset} · {formatDateTime(tx.date)}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3 text-xs">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-semibold tabular-nums text-white">
                  {formatAmount(tx.amount, tx.asset)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">USD value</span>
                <span className="tabular-nums text-slate-300">{formatUsd(tx.usdValue)}</span>
              </div>
            </div>
          );
        })}
        {pageItems.length === 0 && (
          <EmptyState
            title="No transactions found"
            message="Try different filters, or clear your search."
            action={
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setQuery("");
                  setType("all");
                  setRange("all");
                }}
              >
                Reset filters
              </Button>
            }
          />
        )}
        <div className="glass-panel rounded-2xl p-3">
          <Pagination
            page={safePage}
            totalPages={totalPages}
            total={filtered.length}
            perPage={PER_PAGE}
            onPage={setPage}
            compact
          />
        </div>
      </section>
    </div>
  );
}

function TxRow({ tx }: { tx: Transaction }) {
  const meta = TYPE_META[tx.type];
  const Icon = meta.icon;
  const positive = tx.type === "deposit" || tx.type === "trade";
  return (
    <tr className="border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.02]">
      <td className="px-3 py-3">
        <span className="font-mono text-xs font-semibold text-[#C9C1FF]">{shortTxId(tx.id)}</span>
        <p className="mt-0.5 max-w-[220px] truncate text-[11px] text-muted-foreground">
          {tx.description}
        </p>
      </td>
      <td className="px-3 py-3">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2.5 text-[11px] font-semibold capitalize", meta.className)}>
          <Icon className="h-3 w-3" aria-hidden="true" />
          {tx.type}
        </span>
      </td>
      <td className="px-3 py-3 font-medium text-white">{tx.asset}</td>
      <td className={cn("px-3 py-3 text-right font-semibold tabular-nums", positive ? "text-[#00E5B0]" : "text-[#FF6B7A]")}>
        {positive ? "+" : "−"}
        {formatAmount(tx.amount, tx.asset)}
      </td>
      <td className="px-3 py-3 text-right tabular-nums text-slate-300">{formatUsd(tx.usdValue)}</td>
      <td className="px-3 py-3 text-xs text-muted-foreground">{formatDateTime(tx.date)}</td>
      <td className="px-3 py-3 text-right">
        <StatusBadge status={tx.status} />
      </td>
    </tr>
  );
}

function Pagination({
  page,
  totalPages,
  total,
  perPage,
  onPage,
  compact = false,
}: {
  page: number;
  totalPages: number;
  total: number;
  perPage: number;
  onPage: (p: number) => void;
  compact?: boolean;
}) {
  if (total === 0) return null;
  return (
    <div className={cn("flex items-center justify-between gap-2 text-xs text-muted-foreground", compact ? "mt-0" : "mt-4")}>
      <span className="tabular-nums">
        {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} of {total}
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 rounded-lg"
          disabled={page === 1}
          onClick={() => onPage(Math.max(1, page - 1))}
          aria-label="Previous page"
        >
          {"<"}
        </Button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const p = totalPages <= 5 ? i + 1 : Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
          return (
            <button
              key={p}
              onClick={() => onPage(p)}
              className={cn(
                "h-8 w-8 rounded-lg text-xs font-semibold tabular-nums transition-colors",
                p === page ? "bg-brand-gradient text-white" : "text-muted-foreground hover:bg-white/[0.05]"
              )}
              aria-current={p === page ? "page" : undefined}
            >
              {p}
            </button>
          );
        })}
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 rounded-lg"
          disabled={page === totalPages}
          onClick={() => onPage(Math.min(totalPages, page + 1))}
          aria-label="Next page"
        >
          {">"}
        </Button>
      </div>
    </div>
  );
}
