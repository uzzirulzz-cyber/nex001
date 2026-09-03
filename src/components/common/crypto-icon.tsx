"use client";

/**
 * CryptoIcon — circular asset badge with symbol monogram and brand color.
 * Icons are stylized monograms (consistent with a premium dark fintech look)
 * rather than third-party trademarked logos.
 */

import { cn } from "@/lib/utils";

const ICON_STYLES: Record<string, { fg: string; bg: string }> = {
  BTC: { fg: "#F7931A", bg: "rgba(247,147,26,0.14)" },
  ETH: { fg: "#627EEA", bg: "rgba(98,126,234,0.16)" },
  USDT: { fg: "#26A17B", bg: "rgba(38,161,123,0.16)" },
  BNB: { fg: "#F3BA2F", bg: "rgba(243,186,47,0.14)" },
  SOL: { fg: "#9945FF", bg: "rgba(153,69,255,0.16)" },
  XRP: { fg: "#8892A4", bg: "rgba(148,163,184,0.14)" },
  ADA: { fg: "#3468D1", bg: "rgba(52,104,209,0.16)" },
  DOGE: { fg: "#C2A633", bg: "rgba(194,166,51,0.14)" },
  AVAX: { fg: "#E84142", bg: "rgba(232,65,66,0.16)" },
  MATIC: { fg: "#8247E5", bg: "rgba(130,71,229,0.16)" },
  DOT: { fg: "#E6007A", bg: "rgba(230,0,122,0.16)" },
  LINK: { fg: "#2A5ADA", bg: "rgba(42,90,218,0.16)" },
  UNI: { fg: "#FF007A", bg: "rgba(255,0,122,0.14)" },
  ATOM: { fg: "#9BA3B0", bg: "rgba(155,163,176,0.14)" },
  LTC: { fg: "#5B8CC4", bg: "rgba(91,140,196,0.16)" },
  SHIB: { fg: "#FFA409", bg: "rgba(255,164,9,0.14)" },
  NEAR: { fg: "#00C08B", bg: "rgba(0,192,139,0.16)" },
  ARB: { fg: "#4DA2FF", bg: "rgba(77,162,255,0.16)" },
  OP: { fg: "#FF0420", bg: "rgba(255,4,32,0.14)" },
  AAVE: { fg: "#B6509E", bg: "rgba(182,80,158,0.16)" },
};

export function CryptoIcon({
  symbol,
  size = 36,
  className,
}: {
  symbol: string;
  size?: number;
  className?: string;
}) {
  const style = ICON_STYLES[symbol] ?? { fg: "#8B7CF7", bg: "rgba(139, 124, 247,0.16)" };
  const isWide = symbol.length > 4;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold",
        className
      )}
      style={{
        width: size,
        height: size,
        color: style.fg,
        background: style.bg,
        border: `1px solid ${style.fg}33`,
        fontSize: isWide ? size * 0.24 : size * 0.34,
        letterSpacing: symbol.length > 3 ? "-0.02em" : "0",
        boxShadow: `0 0 ${size / 2}px ${style.fg}22`,
      }}
      aria-label={`${symbol} icon`}
      role="img"
    >
      {symbol.slice(0, 4)}
    </span>
  );
}
