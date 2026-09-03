/**
 * BlockExchange.buzz — Application-wide TypeScript type definitions.
 * All financial entities are typed so a real backend can later replace the
 * mock services with zero UI changes.
 */

export type Route =
  | "login"
  | "register"
  | "dashboard"
  | "markets"
  | "trade"
  | "wallet"
  | "statistics"
  | "transactions"
  | "profile"
  | "settings"
  | "security"
  | "notifications"
  | "support";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarInitials: string;
  joinedAt: string;
  verified: boolean;
  tier: "Basic" | "Verified" | "Pro";
}

export interface Session {
  token: string;
  issuedAt: number;
  expiresAt: number;
}

export interface MarketAsset {
  symbol: string;
  name: string;
  /** current demo price in USD */
  price: number;
  /** 24h percentage change, e.g. +2.35 */
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
  /** sparkline seed data (last 24h samples) */
  sparkline: number[];
  color: string;
  category: "layer1" | "layer2" | "defi" | "meme" | "stablecoin";
  favorite: boolean;
}

export type OrderSide = "buy" | "sell";
export type OrderType = "market" | "limit" | "stop";

export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
}

export interface OrderBookSnapshot {
  asks: OrderBookEntry[];
  bids: OrderBookEntry[];
  spread: number;
  spreadPercent: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type Interval = "1m" | "5m" | "15m" | "1H" | "4H" | "1D" | "1W";

export interface WalletAsset {
  symbol: string;
  name: string;
  balance: number;
  usdValue: number;
  change24h: number;
  color: string;
  allocationPercent: number;
}

export type TransactionType =
  | "deposit"
  | "withdraw"
  | "trade"
  | "transfer";

export type TransactionStatus = "completed" | "pending" | "failed";

export interface Transaction {
  id: string;
  type: TransactionType;
  asset: string;
  amount: number;
  usdValue: number;
  date: string;
  status: TransactionStatus;
  description: string;
}

export type NotificationCategory =
  | "security"
  | "account"
  | "market"
  | "system";

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
}

export interface TradingStats {
  totalTrades: number;
  successRate: number;
  portfolioChange: number;
  tradingVolume: number;
  volumeByDay: { label: string; volume: number; trades: number }[];
}

export interface AllocationSlice {
  name: string;
  symbol: string;
  value: number;
  percent: number;
  color: string;
}

export interface BalanceSummary {
  totalUsd: number;
  btcEquivalent: number;
  change24h: number;
  change24hUsd: number;
  sparkline: number[];
}
