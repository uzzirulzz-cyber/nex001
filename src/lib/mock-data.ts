/**
 * BlockExchange.buzz — DEMO data engine.
 *
 * ⚠️ Everything produced here is SAMPLE/DEMO data. No real market feed,
 * no real funds, no real transactions. In production, the services in
 * `src/services/*` would call an authorized exchange API instead.
 *
 * Deterministic seeded PRNG keeps demo values stable per session.
 */

import type {
  AllocationSlice,
  AppNotification,
  BalanceSummary,
  Candle,
  Interval,
  MarketAsset,
  OrderBookSnapshot,
  Transaction,
  TradingStats,
  User,
  WalletAsset,
} from "@/types";

/* ---------- Seeded PRNG ---------- */
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRng(seed: number) {
  const rng = mulberry32(seed);
  return {
    next: rng,
    range: (min: number, max: number) => min + rng() * (max - min),
    int: (min: number, max: number) => Math.floor(min + rng() * (max - min + 1)),
    pick: <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)],
  };
}

/* ---------- Market assets ---------- */
interface SeedAsset {
  symbol: string;
  name: string;
  price: number;
  change: number;
  volume: number;
  mcap: number;
  color: string;
  category: MarketAsset["category"];
  favorite: boolean;
}

const MARKET_SEED: SeedAsset[] = [
  { symbol: "BTC", name: "Bitcoin", price: 43629.2, change: 2.35, volume: 28_453_900_000, mcap: 854_600_000_000, color: "#F7931A", category: "layer1", favorite: true },
  { symbol: "ETH", name: "Ethereum", price: 2356.45, change: 1.18, volume: 14_210_800_000, mcap: 282_700_000_000, color: "#627EEA", category: "layer1", favorite: true },
  { symbol: "USDT", name: "Tether", price: 1.0, change: -0.01, volume: 52_318_600_000, mcap: 104_100_000_000, color: "#26A17B", category: "stablecoin", favorite: true },
  { symbol: "BNB", name: "BNB", price: 312.48, change: 0.86, volume: 1_485_200_000, mcap: 47_260_000_000, color: "#F3BA2F", category: "layer1", favorite: true },
  { symbol: "SOL", name: "Solana", price: 98.34, change: 4.72, volume: 2_871_400_000, mcap: 43_200_000_000, color: "#9945FF", category: "layer1", favorite: true },
  { symbol: "XRP", name: "XRP", price: 0.5231, change: -1.24, volume: 1_058_700_000, mcap: 28_510_000_000, color: "#23292F", category: "layer1", favorite: false },
  { symbol: "ADA", name: "Cardano", price: 0.4518, change: 1.64, volume: 512_300_000, mcap: 16_140_000_000, color: "#0033AD", category: "layer1", favorite: false },
  { symbol: "DOGE", name: "Dogecoin", price: 0.08142, change: -2.18, volume: 984_500_000, mcap: 11_750_000_000, color: "#C2A633", category: "meme", favorite: false },
  { symbol: "AVAX", name: "Avalanche", price: 36.72, change: 3.11, volume: 689_200_000, mcap: 13_990_000_000, color: "#E84142", category: "layer1", favorite: false },
  { symbol: "MATIC", name: "Polygon", price: 0.9124, change: -0.84, volume: 421_800_000, mcap: 8_540_000_000, color: "#8247E5", category: "layer2", favorite: false },
  { symbol: "DOT", name: "Polkadot", price: 7.14, change: 0.42, volume: 288_400_000, mcap: 9_610_000_000, color: "#E6007A", category: "layer1", favorite: false },
  { symbol: "LINK", name: "Chainlink", price: 14.87, change: 2.94, volume: 352_100_000, mcap: 8_730_000_000, color: "#2A5ADA", category: "defi", favorite: false },
  { symbol: "UNI", name: "Uniswap", price: 6.43, change: -1.52, volume: 189_600_000, mcap: 4_830_000_000, color: "#FF007A", category: "defi", favorite: false },
  { symbol: "ATOM", name: "Cosmos", price: 9.86, change: 1.09, volume: 176_900_000, mcap: 3_910_000_000, color: "#2E3148", category: "layer1", favorite: false },
  { symbol: "LTC", name: "Litecoin", price: 68.91, change: -0.61, volume: 431_500_000, mcap: 5_170_000_000, color: "#345D9D", category: "layer1", favorite: false },
  { symbol: "SHIB", name: "Shiba Inu", price: 0.00000918, change: 3.68, volume: 312_400_000, mcap: 5_410_000_000, color: "#FFA409", category: "meme", favorite: false },
  { symbol: "NEAR", name: "NEAR Protocol", price: 3.29, change: 5.24, volume: 348_800_000, mcap: 3_560_000_000, color: "#00C08B", category: "layer1", favorite: false },
  { symbol: "ARB", name: "Arbitrum", price: 1.14, change: -2.43, volume: 265_700_000, mcap: 3_210_000_000, color: "#0E2A47", category: "layer2", favorite: false },
  { symbol: "OP", name: "Optimism", price: 2.41, change: 1.87, volume: 198_200_000, mcap: 2_590_000_000, color: "#FF0420", category: "layer2", favorite: false },
  { symbol: "AAVE", name: "Aave", price: 94.28, change: -1.14, volume: 142_600_000, mcap: 1_410_000_000, color: "#B6509E", category: "defi", favorite: false },
];

/** Generate sparkline (last ~24h, 24 samples) from seed price/change. */
function genSparkline(seed: number, price: number, change: number): number[] {
  const rng = createRng(seed);
  const target = price;
  const start = price / (1 + change / 100);
  const points: number[] = [];
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const base = start + (target - start) * t;
    const noise = rng.range(-0.008, 0.008) * base;
    points.push(Math.max(0.00000001, base + noise));
  }
  points[23] = target;
  return points;
}

export function buildMarketAssets(): MarketAsset[] {
  return MARKET_SEED.map((s, i) => {
    const volatility = s.price * 0.028;
    return {
      symbol: s.symbol,
      name: s.name,
      price: s.price,
      change24h: s.change,
      high24h: s.price + Math.abs(s.change) / 100 * s.price * 0.6 + volatility * 0.4,
      low24h: Math.max(0.00000001, s.price - Math.abs(s.change) / 100 * s.price * 0.6 - volatility * 0.4),
      volume24h: s.volume,
      marketCap: s.mcap,
      sparkline: genSparkline(1337 + i * 97, s.price, s.change),
      color: s.color,
      category: s.category,
      favorite: s.favorite,
    };
  });
}

/** Random-walk tick used by the simulated live feed. Returns new price + change. */
export function tickAsset(asset: MarketAsset): { price: number; change24h: number } {
  const rng = createRng(Date.now() % 100000 + asset.symbol.charCodeAt(0) * 31);
  const driftPct = rng.range(-0.0025, 0.0025);
  const newPrice = Math.max(0.00000001, asset.price * (1 + driftPct));
  const newChange = asset.change24h + driftPct * 100 * 0.7;
  return { price: newPrice, change24h: Math.max(-30, Math.min(30, newChange)) };
}

/* ---------- Candles ---------- */
const INTERVAL_MS: Record<Interval, number> = {
  "1m": 60_000,
  "5m": 300_000,
  "15m": 900_000,
  "1H": 3_600_000,
  "4H": 14_400_000,
  "1D": 86_400_000,
  "1W": 604_800_000,
};

export function buildCandles(symbol: string, interval: Interval, count = 90): Candle[] {
  const seed = symbol.split("").reduce((a, c) => a + c.charCodeAt(0), 0) * 13 + interval.length * 7;
  const rng = createRng(seed);
  const base =
    MARKET_SEED.find((m) => m.symbol === symbol)?.price ?? 100;
  const stepMs = INTERVAL_MS[interval];
  const now = Math.floor(Date.now() / stepMs) * stepMs;
  const scale = stepMs >= 86_400_000 ? 0.08 : stepMs >= 14_400_000 ? 0.045 : 0.018;

  let price = base * (1 - rng.range(0.06, 0.14));
  const candles: Candle[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const open = price;
    const dir = rng.next();
    const move = open * scale * (dir > 0.48 ? rng.range(0.05, 1) : -rng.range(0.05, 1));
    const close = Math.max(0.00000001, open + move);
    const high = Math.max(open, close) * (1 + rng.range(0.002, 0.012));
    const low = Math.min(open, close) * (1 - rng.range(0.002, 0.012));
    const volume = base > 1000 ? rng.range(80, 640) : rng.range(4_000, 48_000);
    candles.push({
      time: now - i * stepMs,
      open,
      high,
      low,
      close,
      volume,
    });
    price = close;
  }
  // Anchor last candle to current demo price for continuity
  const last = candles[candles.length - 1];
  last.close = base;
  last.high = Math.max(last.high, base);
  last.low = Math.min(last.low, base);
  return candles;
}

/* ---------- Order book ---------- */
export function buildOrderBook(midPrice: number, seed = 7): OrderBookSnapshot {
  const rng = createRng(seed + Math.floor(midPrice));
  const asks: OrderBookEntry[] = [];
  const bids: OrderBookEntry[] = [];
  let askTotal = 0;
  let bidTotal = 0;
  for (let i = 0; i < 12; i++) {
    const askAmount = rng.range(0.02, 2.4);
    askTotal += askAmount;
    asks.push({
      price: midPrice * (1 + 0.0006 * (i + 1) + rng.range(0, 0.0004)),
      amount: askAmount,
      total: askTotal,
    });
    const bidAmount = rng.range(0.02, 2.4);
    bidTotal += bidAmount;
    bids.push({
      price: midPrice * (1 - 0.0006 * (i + 1) - rng.range(0, 0.0004)),
      amount: bidAmount,
      total: bidTotal,
    });
  }
  const bestAsk = asks[0].price;
  const bestBid = bids[0].price;
  const spread = bestAsk - bestBid;
  return {
    asks: asks.sort((a, b) => b.price - a.price),
    bids: bids.sort((a, b) => b.price - a.price),
    spread,
    spreadPercent: (spread / midPrice) * 100,
  };
}

/* ---------- Wallet & balance ---------- */
export function buildWallet(): WalletAsset[] {
  const assets: [string, string, number, number, string][] = [
    ["BTC", "Bitcoin", 0.1987, 2.35, "#F7931A"],
    ["ETH", "Ethereum", 2.842, 1.18, "#627EEA"],
    ["USDT", "Tether", 3150.0, -0.01, "#26A17B"],
    ["BNB", "BNB", 6.41, 0.86, "#F3BA2F"],
    ["SOL", "Solana", 21.35, 4.72, "#9945FF"],
    ["XRP", "XRP", 1450.0, -1.24, "#6B7280"],
  ];
  const prices: Record<string, number> = {
    BTC: 43629.2, ETH: 2356.45, USDT: 1.0, BNB: 312.48, SOL: 98.34, XRP: 0.5231,
  };
  const total = assets.reduce((sum, [sym, , bal]) => sum + bal * prices[sym], 0);
  return assets.map(([symbol, name, balance, change24h, color]) => {
    const usdValue = balance * prices[symbol];
    return {
      symbol,
      name,
      balance,
      usdValue,
      change24h,
      color,
      allocationPercent: (usdValue / total) * 100,
    };
  });
}

export function buildBalanceSummary(): BalanceSummary {
  const wallet = buildWallet();
  const totalUsd = wallet.reduce((s, a) => s + a.usdValue, 0);
  const change24h = wallet.reduce(
    (s, a) => s + (a.change24h * a.usdValue) / totalUsd,
    0
  );
  const spark = genSparkline(4242, totalUsd, change24h);
  return {
    totalUsd,
    btcEquivalent: totalUsd / 43629.2,
    change24h,
    change24hUsd: (totalUsd * change24h) / 100,
    sparkline: spark,
  };
}

export function buildAllocation(): AllocationSlice[] {
  const wallet = buildWallet();
  const total = wallet.reduce((s, a) => s + a.usdValue, 0);
  const top = wallet.slice(0, 4);
  const othersValue = wallet.slice(4).reduce((s, a) => s + a.usdValue, 0);
  const slices = top.map((a) => ({
    name: a.name,
    symbol: a.symbol,
    value: a.usdValue,
    percent: (a.usdValue / total) * 100,
    color: a.color,
  }));
  slices.push({
    name: "Others",
    symbol: "MISC",
    value: othersValue,
    percent: (othersValue / total) * 100,
    color: "#6366F1",
  });
  return slices;
}

/* ---------- Transactions ---------- */
const TX_STATUS_WEIGHT: Transaction["status"][] = [
  "completed", "completed", "completed", "completed", "completed",
  "completed", "completed", "pending", "pending", "failed",
];

const TX_SEEDS: { type: Transaction["type"]; asset: string; desc: string }[] = [
  { type: "deposit", asset: "USDT", desc: "Deposit via demo payment rail" },
  { type: "withdraw", asset: "BTC", desc: "Withdrawal to demo address" },
  { type: "trade", asset: "BTC", desc: "Buy BTC / USDT" },
  { type: "trade", asset: "ETH", desc: "Sell ETH / USDT" },
  { type: "transfer", asset: "USDT", desc: "Internal demo transfer" },
  { type: "deposit", asset: "SOL", desc: "Deposit via demo gateway" },
  { type: "trade", asset: "SOL", desc: "Buy SOL / USDT" },
  { type: "withdraw", asset: "ETH", desc: "Withdrawal pending review" },
  { type: "transfer", asset: "BNB", desc: "Transfer to savings wallet" },
  { type: "deposit", asset: "USDT", desc: "Deposit via demo payment rail" },
  { type: "trade", asset: "BNB", desc: "Sell BNB / USDT" },
  { type: "trade", asset: "BTC", desc: "Sell BTC / USDT" },
];

const ASSET_PRICES: Record<string, number> = {
  BTC: 43629.2, ETH: 2356.45, USDT: 1.0, BNB: 312.48, SOL: 98.34, XRP: 0.5231,
};

export function buildTransactions(count = 48): Transaction[] {
  const rng = createRng(9091);
  const txs: Transaction[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const seed = TX_SEEDS[i % TX_SEEDS.length];
    const price = ASSET_PRICES[seed.asset] ?? 1;
    const amount =
      seed.type === "deposit" || seed.type === "withdraw"
        ? seed.asset === "USDT"
          ? rng.range(100, 1200)
          : seed.asset === "BTC"
            ? rng.range(0.005, 0.08)
            : rng.range(0.4, 8)
        : rng.range(0.01, 0.5);
    const usdValue =
      seed.type === "trade" ? amount * price : seed.asset === "USDT" ? amount : amount * price;
    const status =
      seed.type === "withdraw" && i % 5 === 3
        ? "pending"
        : i % 11 === 7
          ? "failed"
          : "completed";
    txs.push({
      id: `BX${(97234100 + i * 137).toString()}${String.fromCharCode(65 + (i % 26))}`,
      type: seed.type,
      asset: seed.asset,
      amount: seed.type === "deposit" ? Math.abs(amount) : seed.type === "trade" ? amount : amount,
      usdValue,
      date: new Date(now - i * rng.range(2, 9) * 3600_000 - rng.int(0, 50) * 60_000).toISOString(),
      status,
      description: seed.desc,
    });
  }
  return txs;
}

/* ---------- Statistics ---------- */
export function buildTradingStats(): TradingStats {
  const rng = createRng(5150);
  const volumeByDay = Array.from({ length: 7 }, (_, i) => ({
    label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
    volume: rng.range(2100, 3400),
    trades: rng.int(62, 96),
  }));
  return {
    totalTrades: 560,
    successRate: 78.6,
    portfolioChange: 12.4,
    tradingVolume: 18_642.5,
    volumeByDay,
  };
}

export function buildStatsSeries(period: "daily" | "weekly" | "monthly" | "yearly"): { label: string; volume: number; trades: number }[] {
  const rng = createRng(period.length * 616);
  if (period === "daily") {
    return Array.from({ length: 12 }, (_, i) => ({
      label: `${9 + i > 12 ? 9 + i - 12 : 9 + i}:00`,
      volume: rng.range(900, 2600),
      trades: rng.int(18, 44),
    })).map((d, i) => ({ ...d, label: i < 3 ? `${9 + i}:00` : i < 6 ? `${(9 + i - 3) * 2}:00` : `${9 + i - 6}:00` }));
  }
  if (period === "weekly") {
    return Array.from({ length: 7 }, (_, i) => ({
      label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
      volume: rng.range(2100, 3400),
      trades: rng.int(62, 96),
    }));
  }
  if (period === "monthly") {
    return Array.from({ length: 12 }, (_, i) => ({
      label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
      volume: rng.range(5200, 9800),
      trades: rng.int(380, 640),
    }));
  }
  return ["2022", "2023", "2024", "2025", "2026"].map((label) => ({
    label,
    volume: rng.range(42000, 78000),
    trades: rng.int(4200, 7400),
  }));
}

/* ---------- Notifications ---------- */
export function buildNotifications(): AppNotification[] {
  const now = Date.now();
  return [
    {
      id: "n1",
      category: "security",
      title: "New login detected",
      description: "A successful sign-in to your account from Chrome on macOS. If this wasn't you, secure your account immediately.",
      timestamp: new Date(now - 12 * 60000).toISOString(),
      read: false,
    },
    {
      id: "n2",
      category: "market",
      title: "BTC moved +2.35% in 24h",
      description: "Bitcoin is trending on your watchlist. Review the market page for the full breakdown.",
      timestamp: new Date(now - 46 * 60000).toISOString(),
      read: false,
    },
    {
      id: "n3",
      category: "account",
      title: "Verification complete",
      description: "Your identity verification was approved. Your demo account now shows the verified badge.",
      timestamp: new Date(now - 5 * 3600_000).toISOString(),
      read: true,
    },
    {
      id: "n4",
      category: "system",
      title: "Scheduled maintenance",
      description: "Demo trading simulation will pause for maintenance on Sunday 02:00–02:30 UTC.",
      timestamp: new Date(now - 26 * 3600_000).toISOString(),
      read: true,
    },
    {
      id: "n5",
      category: "market",
      title: "SOL volume spike",
      description: "Solana 24h volume increased sharply. Watch the order book for liquidity changes.",
      timestamp: new Date(now - 2 * 24 * 3600_000).toISOString(),
      read: true,
    },
    {
      id: "n6",
      category: "security",
      title: "Two-factor authentication enabled",
      description: "2FA was activated on your account. You will now be asked for a code at sign-in.",
      timestamp: new Date(now - 4 * 24 * 3600_000).toISOString(),
      read: true,
    },
  ];
}

/* ---------- Demo user ---------- */
export function buildDemoUser(name = "Alex Morgan"): User {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return {
    id: "BX000000",
    fullName: name,
    email: "demo.alex@blockexchange.buzz",
    phone: "+1 (555) 014-2290",
    avatarInitials: initials,
    joinedAt: new Date(Date.now() - 384 * 24 * 3600_000).toISOString(),
    verified: true,
    tier: "Pro",
  };
}

/* ---------- Support knowledge base (demo content) ---------- */
export const SUPPORT_FAQS: { q: string; a: string; tag: string }[] = [
  {
    q: "What is Demo Mode?",
    a: "Demo Mode powers this environment with sample balances, sample orders and sample market data. No real funds move and no transaction is ever executed. When a production backend is connected and authorized, real services replace the demo services.",
    tag: "Getting started",
  },
  {
    q: "How do deposits and withdrawals work here?",
    a: "In Demo Mode, deposit, withdraw and transfer open informational dialogs and record simulated activity. Connect an authorized backend to enable real rails with proper KYC and compliance checks.",
    tag: "Wallet",
  },
  {
    q: "Is my demo trading data saved?",
    a: "Only your demo session preferences are kept locally. Sensitive authentication material is never stored in the frontend or localStorage.",
    tag: "Account",
  },
  {
    q: "Which markets can I follow?",
    a: "The demo watchlist includes BTC, ETH, USDT, BNB, SOL, XRP, ADA and more. The market page adds filtering, sorting, favorites and search across all demo assets.",
    tag: "Markets",
  },
  {
    q: "How do I secure my account?",
    a: "The Security Center lets you review password strength, two-factor authentication, active sessions and login history. Sensitive actions require confirmation dialogs.",
    tag: "Security",
  },
];
