"use client";

/**
 * BlockExchange.buzz brand assets.
 * Concept: hexagonal block outline (blockchain) framing a block-built "B",
 * with a gradient stroke from electric violet to cyan. Wordmark is lowercase
 * with "buzz" highlighted in the brand gradient.
 */

import { cn } from "@/lib/utils";

function LogoMark({ className, size = 36 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="bxGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46FF" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      {/* Hexagonal block */}
      <path
        d="M20 2.5 L34.49 10.75 V27.25 L20 35.5 L5.51 27.25 V10.75 Z"
        fill="url(#bxGrad)"
        fillOpacity="0.16"
      />
      <path
        d="M20 2.5 L34.49 10.75 V27.25 L20 35.5 L5.51 27.25 V10.75 Z"
        stroke="url(#bxGrad)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Block-built "B" */}
      <rect x="13.4" y="11.6" width="3.4" height="16.8" rx="1.7" fill="url(#bxGrad)" />
      <rect x="19.2" y="11.6" width="8.2" height="7" rx="2.4" fill="url(#bxGrad)" />
      <rect x="19.2" y="21.4" width="9.8" height="7" rx="2.4" fill="url(#bxGrad)" />
    </svg>
  );
}

export function LogoMarkOnly({ size = 36, className }: { size?: number; className?: string }) {
  return <LogoMark size={size} className={className} />;
}

export function BrandLogo({
  size = 38,
  compact = false,
  className,
}: {
  size?: number;
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <LogoMark size={size} className="drop-shadow-[0_0_12px_rgba(79,70,255,0.45)]" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-white">
            blockexchange
            <span className="text-gradient font-bold">.buzz</span>
          </span>
          <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.28em] text-muted-foreground">
            Trade · Exchange · Grow
          </span>
        </span>
      )}
    </span>
  );
}
