"use client";

/**
 * AuthLayout — shared split-screen shell for login/register.
 * Left: brand showcase with animated market motif (demo data).
 * Right: the form card.
 */

import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { DemoBadge } from "@/components/common/ui-bits";
import { Sparkline } from "@/components/common/sparkline";

export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  const reduce = useReducedMotion();
  const fade = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div className="bg-app relative min-h-screen">
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#4F46FF]/14 blur-[120px]" />
        <div className="absolute -right-32 top-1/3 h-80 w-80 rounded-full bg-[#06B6D4]/10 blur-[110px]" />
        <div className="absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      </div>

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-16">
        {/* Brand showcase */}
        <motion.div {...fade} className="hidden flex-col lg:flex">
          <BrandLogo size={44} />
          <div className="mt-10 max-w-md">
            <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
              Trade. Exchange.{" "}
              <span className="text-gradient">Grow.</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-400">
              Explore digital assets and manage your portfolio from one
              powerful dashboard. Track markets, analyze performance and
              review your activity — all in one place.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { label: "Assets", value: "20+" },
                { label: "Markets", value: "24/7" },
                { label: "Uptime", value: "99.9%" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="glass-panel rounded-2xl px-4 py-3"
                >
                  <p className="text-lg font-bold tabular-nums text-white">{s.value}</p>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Demo ticker motif */}
            <div className="glass-panel mt-8 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7931A]/14 text-xs font-bold text-[#F7931A]">
                    BTC
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">Bitcoin</p>
                    <p className="text-xs tabular-nums text-slate-400">$43,629.20</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Sparkline data={[43200, 43410, 43380, 43520, 43470, 43600, 43629]} positive width={80} height={28} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#22C55E]/12 px-2 py-0.5 text-xs font-semibold text-[#4ADE80]">
                    <TrendingUp className="h-3 w-3" aria-hidden="true" /> +2.35%
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Sample market data — demo mode
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
              <span>No real funds move in this environment.</span>
              <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
            </div>
          </div>
        </motion.div>

        {/* Form card */}
        <motion.div
          {...fade}
          className="mx-auto w-full max-w-md"
          role="region"
          aria-label={title}
        >
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <BrandLogo size={36} />
            <DemoBadge compact />
          </div>
          <div className="glass-panel-strong rounded-3xl p-6 sm:p-8">
            <div className="mb-6 hidden justify-end lg:flex">
              <DemoBadge />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
