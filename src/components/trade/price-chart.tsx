"use client";

/**
 * PriceChart — professional trading chart rendered as custom SVG for full
 * control: candlestick / area / line modes, volume bars, time intervals,
 * crosshair + tooltip, fullscreen. Data comes from `marketService` (demo
 * candles) behind a clean abstraction so a real feed can be swapped in.
 */

import { useMemo, useRef, useState } from "react";
import {
  CandlestickChart,
  AreaChart as AreaIcon,
  LineChart as LineIcon,
  Maximize2,
  Minimize2,
  Loader2,
} from "lucide-react";
import { marketService } from "@/services/api";
import type { Candle, Interval } from "@/types";
import { formatPrice, formatVolume } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

const INTERVALS: Interval[] = ["1m", "5m", "15m", "1H", "4H", "1D", "1W"];
type ChartKind = "candles" | "area" | "line";

const PADDING = { top: 18, right: 56, bottom: 44, left: 8 };

export function PriceChart({
  symbol,
  onPriceUpdate,
}: {
  symbol: string;
  onPriceUpdate?: (price: number, change: number) => void;
}) {
  const [interval, setInterval] = useState<Interval>("1H");
  const [kind, setKind] = useState<ChartKind>("candles");
  const [fullscreen, setFullscreen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: candles, isLoading, isError, refetch } = useQuery({
    queryKey: ["candles", symbol, interval],
    queryFn: () => marketService.getCandles(symbol, interval),
    staleTime: 60_000,
  });

  const W = fullscreen ? 1280 : 860;
  const H = fullscreen ? 640 : 380;
  const VOL_H = 64;

  const model = useMemo(() => {
    if (!candles?.length) return null;
    const cw = (W - PADDING.left - PADDING.right) / candles.length;
    const volTop = H - PADDING.bottom - VOL_H;
    const priceArea = { top: PADDING.top, height: volTop - PADDING.top - 8 };
    const highs = Math.max(...candles.map((c) => c.high));
    const lows = Math.min(...candles.map((c) => c.low));
    const range = highs - lows || highs * 0.01;
    const maxVol = Math.max(...candles.map((c) => c.volume));
    const y = (price: number) =>
      priceArea.top + (1 - (price - lows) / range) * priceArea.height;
    const x = (i: number) => PADDING.left + i * cw + cw / 2;
    const last = candles[candles.length - 1];
    const first = candles[0];
    const change = ((last.close - first.open) / first.open) * 100;
    return { cw, volTop, priceArea, highs, lows, maxVol, y, x, last, change };
  }, [candles, W, H]);

  const closes = useMemo(
    () => candles?.map((c, i) => ({ x: model?.x(i) ?? 0, v: c.close, y: model?.y(c.close) ?? 0 })) ?? [],
    [candles, model]
  );

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    if (!model || !candles) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.floor((px - PADDING.left) / model.cw);
    setHover(i >= 0 && i < candles.length ? i : null);
  }

  const hovered = hover != null && candles ? candles[hover] : null;
  const positive = model ? model.last.close >= model.last.open : true;
  const gridLines = model
    ? Array.from({ length: 5 }, (_, i) => model.lows + ((model.highs - model.lows) / 4) * i)
    : [];

  return (
    <div
      ref={containerRef}
      className={cn(
        "glass-panel relative flex flex-col rounded-3xl",
        fullscreen && "fixed inset-0 z-50 rounded-none border-0"
      )}
      role="region"
      aria-label={`${symbol} price chart`}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] px-3 py-2.5 sm:px-4">
        <span className="mr-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {symbol}/USDT
        </span>
        <div className="flex flex-1 flex-wrap items-center gap-1" role="group" aria-label="Time interval">
          {INTERVALS.map((iv) => (
            <button
              key={iv}
              onClick={() => setInterval(iv)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors",
                interval === iv
                  ? "bg-[#4F46FF]/20 text-[#C7D2FE]"
                  : "text-muted-foreground hover:bg-white/[0.05] hover:text-slate-200"
              )}
              aria-pressed={interval === iv}
            >
              {iv}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Chart type">
          {(
            [
              ["candles", CandlestickChart],
              ["area", AreaIcon],
              ["line", LineIcon],
            ] as const
          ).map(([k, Icon]) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={cn(
                "rounded-lg p-1.5 transition-colors",
                kind === k
                  ? "bg-[#4F46FF]/20 text-[#C7D2FE]"
                  : "text-muted-foreground hover:bg-white/[0.05] hover:text-slate-200"
              )}
              aria-pressed={kind === k}
              aria-label={`${k} chart`}
              title={`${k} chart`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            onClick={() => setFullscreen((v) => !v)}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-slate-200"
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Hover OHLC readout */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pt-2 text-[11px] tabular-nums sm:px-4" aria-live="polite">
        {hovered ? (
          <>
            <OHLC label="O" value={hovered.open} />
            <OHLC label="H" value={hovered.high} />
            <OHLC label="L" value={hovered.low} />
            <OHLC label="C" value={hovered.close} highlight={hovered.close >= hovered.open} />
            <span className="text-muted-foreground">
              Vol <span className="text-slate-300">{formatVolume(hovered.volume)}</span>
            </span>
          </>
        ) : (
          model && (
            <span className={positive ? "text-[#4ADE80]" : "text-[#F87171]"}>
              {interval} chart · {model.change >= 0 ? "+" : ""}
              {model.change.toFixed(2)}% over range
            </span>
          )
        )}
      </div>

      {/* Chart body */}
      <div className="relative min-h-[260px] flex-1 px-2 pb-2 sm:min-h-[300px]">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading chart…
          </div>
        )}
        {isError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            <p>Unable to load chart data.</p>
            <button onClick={() => refetch()} className="text-xs font-semibold text-[#A5B4FC]">
              Retry
            </button>
          </div>
        )}
        {model && candles && (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-full w-full touch-pan-y"
            onMouseMove={onMove}
            onMouseLeave={() => setHover(null)}
            aria-label={`${symbol} price chart, ${kind} view`}
          >
            <defs>
              <linearGradient id="chartArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4F46FF" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#4F46FF" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal grid + price labels */}
            {gridLines.map((p, i) => (
              <g key={i}>
                <line
                  x1={PADDING.left}
                  x2={W - PADDING.right}
                  y1={model.y(p)}
                  y2={model.y(p)}
                  stroke="rgba(148,163,184,0.08)"
                  strokeDasharray="3 5"
                />
                <text
                  x={W - PADDING.right + 6}
                  y={model.y(p) + 3}
                  fill="#64748B"
                  fontSize="10"
                  fontFamily="var(--font-geist-mono)"
                >
                  {formatPrice(p)}
                </text>
              </g>
            ))}

            {/* Volume bars */}
            {candles.map((c, i) => (
              <rect
                key={`v${i}`}
                x={model.x(i) - model.cw * 0.32}
                width={model.cw * 0.64}
                y={model.volTop + (1 - c.volume / model.maxVol) * VOL_H}
                height={Math.max(1, (c.volume / model.maxVol) * VOL_H)}
                rx={1}
                fill={c.close >= c.open ? "#22C55E" : "#EF4444"}
                opacity={hover === i ? 0.75 : 0.28}
              />
            ))}

            {/* Candles / area / line */}
            {kind === "candles" &&
              candles.map((c, i) => {
                const up = c.close >= c.open;
                const color = up ? "#22C55E" : "#EF4444";
                const bodyTop = model.y(Math.max(c.open, c.close));
                const bodyH = Math.max(1.2, Math.abs(model.y(c.open) - model.y(c.close)));
                return (
                  <g key={i} opacity={hover == null || hover === i ? 1 : 0.55}>
                    <line
                      x1={model.x(i)}
                      x2={model.x(i)}
                      y1={model.y(c.high)}
                      y2={model.y(c.low)}
                      stroke={color}
                      strokeWidth={Math.max(0.8, model.cw * 0.09)}
                    />
                    <rect
                      x={model.x(i) - model.cw * 0.3}
                      width={model.cw * 0.6}
                      y={bodyTop}
                      height={bodyH}
                      rx={Math.min(2, model.cw * 0.14)}
                      fill={up ? "rgba(34,197,94,0.85)" : "rgba(239,68,68,0.85)"}
                      stroke={color}
                      strokeWidth={0.8}
                    />
                  </g>
                );
              })}

            {kind === "area" && (
              <>
                <path
                  d={`M ${closes.map((p) => `${p.x},${p.y}`).join(" L ")} L ${closes[closes.length - 1]?.x},${model.priceArea.top + model.priceArea.height} L ${closes[0]?.x},${model.priceArea.top + model.priceArea.height} Z`}
                  fill="url(#chartArea)"
                />
                <path
                  d={`M ${closes.map((p) => `${p.x},${p.y}`).join(" L ")}`}
                  fill="none"
                  stroke="#6366F1"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </>
            )}

            {kind === "line" && (
              <path
                d={`M ${closes.map((p) => `${p.x},${p.y}`).join(" L ")}`}
                fill="none"
                stroke="#06B6D4"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            )}

            {/* Last price line */}
            <g>
              <line
                x1={PADDING.left}
                x2={W - PADDING.right}
                y1={model.y(model.last.close)}
                y2={model.y(model.last.close)}
                stroke={positive ? "#22C55E" : "#EF4444"}
                strokeDasharray="5 4"
                opacity="0.7"
              />
              <rect
                x={W - PADDING.right + 2}
                y={model.y(model.last.close) - 9}
                width={52}
                height={18}
                rx={4}
                fill={positive ? "#22C55E" : "#EF4444"}
              />
              <text
                x={W - PADDING.right + 28}
                y={model.y(model.last.close) + 4}
                textAnchor="middle"
                fill="#fff"
                fontSize="10"
                fontWeight="700"
                fontFamily="var(--font-geist-mono)"
              >
                {formatPrice(model.last.close)}
              </text>
            </g>

            {/* Crosshair */}
            {hovered && hover != null && (
              <g pointerEvents="none">
                <line
                  x1={model.x(hover)}
                  x2={model.x(hover)}
                  y1={PADDING.top}
                  y2={H - PADDING.bottom}
                  stroke="rgba(148,163,184,0.35)"
                  strokeDasharray="4 4"
                />
                <line
                  x1={PADDING.left}
                  x2={W - PADDING.right}
                  y1={model.y(hovered.close)}
                  y2={model.y(hovered.close)}
                  stroke="rgba(148,163,184,0.25)"
                  strokeDasharray="4 4"
                />
                <circle
                  cx={model.x(hover)}
                  cy={model.y(hovered.close)}
                  r="3.5"
                  fill={hovered.close >= hovered.open ? "#22C55E" : "#EF4444"}
                  stroke="#030712"
                  strokeWidth="1.5"
                />
              </g>
            )}
          </svg>
        )}
      </div>
    </div>
  );
}

function OHLC({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <span className="text-muted-foreground">
      {label}{" "}
      <span className={highlight == null ? "text-slate-300" : highlight ? "text-[#4ADE80]" : "text-[#F87171]"}>
        {formatPrice(value)}
      </span>
    </span>
  );
}
