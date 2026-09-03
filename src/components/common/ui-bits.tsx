"use client";

/**
 * Shared UI primitives: change badges, status badges, section headers,
 * state views (error/empty), skeleton blocks and the DEMO indicator.
 */

import { AlertTriangle, FlaskConical, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { TransactionStatus } from "@/types";

export function ChangeBadge({
  value,
  size = "md",
  className,
}: {
  value: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const positive = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-semibold tabular-nums",
        size === "sm" && "px-1.5 py-0.5 text-[10px]",
        size === "md" && "px-2 py-0.5 text-xs",
        size === "lg" && "px-2.5 py-1 text-sm",
        positive
          ? "bg-[#22C55E]/12 text-[#4ADE80]"
          : "bg-[#EF4444]/12 text-[#F87171]",
        className
      )}
    >
      <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
        <path
          d={positive ? "M4 0 L8 7 H0 Z" : "M4 8 L0 1 H8 Z"}
          fill="currentColor"
        />
      </svg>
      {positive ? "+" : ""}
      {value.toFixed(2)}%
    </span>
  );
}

const STATUS_META: Record<TransactionStatus, { label: string; className: string }> = {
  completed: { label: "Completed", className: "bg-[#22C55E]/12 text-[#4ADE80] border-[#22C55E]/25" },
  pending: { label: "Pending", className: "bg-[#F59E0B]/12 text-[#FBBF24] border-[#F59E0B]/25" },
  failed: { label: "Failed", className: "bg-[#EF4444]/12 text-[#F87171] border-[#EF4444]/25" },
};

export function StatusBadge({ status }: { status: TransactionStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        meta.className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "completed" && "bg-[#22C55E]",
          status === "pending" && "bg-[#F59E0B] animate-pulse",
          status === "failed" && "bg-[#EF4444]"
        )}
      />
      {meta.label}
    </span>
  );
}

/** DEMO MODE indicator — always visible while demoMode is enabled. */
export function DemoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/35 bg-[#06B6D4]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#22D3EE]",
        compact && "px-2 py-0.5"
      )}
      title="All balances, orders and transactions in this environment are sample data. No real funds move."
    >
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      {compact ? "Demo" : "Demo Mode"}
    </span>
  );
}

export function SectionHeader({
  title,
  action,
  subtitle,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function ErrorState({
  message = "Unable to load data.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#EF4444]/20 bg-[#EF4444]/5 px-6 py-10 text-center">
      <AlertTriangle className="h-8 w-8 text-[#F87171]" aria-hidden="true" />
      <p className="text-sm text-slate-300">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="gap-2">
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  message,
  action,
}: {
  title?: string;
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
      <Inbox className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      <p className="text-sm font-medium text-slate-200">{title}</p>
      {message && <p className="max-w-xs text-xs text-muted-foreground">{message}</p>}
      {action}
    </div>
  );
}

export function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn("skeleton-shimmer rounded-xl", className)} />;
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBlock key={i} className="h-14 w-full" />
      ))}
    </div>
  );
}
