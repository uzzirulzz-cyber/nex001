/**
 * BlockExchange.buzz — Service layer.
 *
 * The UI never calls an API directly. Every view/store consumes these
 * services. In DEMO mode they resolve with sample data after simulated
 * latency. To go live, replace each mock implementation with an authorized
 * backend call — the function signatures stay identical.
 */

import { config } from "@/lib/config";
import {
  buildCandles,
  buildOrderBook,
  buildTradingStats,
  buildStatsSeries,
  buildNotifications,
  buildDemoUser,
} from "@/lib/mock-data";
import type {
  AppNotification,
  Candle,
  Interval,
  OrderBookSnapshot,
  OrderSide,
  OrderType,
  Session,
  TradingStats,
  Transaction,
  User,
} from "@/types";

function delay<T>(value: T, ms = config.simulatedLatencyMs): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

/* ================= authService ================= */
export const authService = {
  async login(credentials: { identifier: string; password: string }): Promise<{ user: User; session: Session }> {
    await delay(null, 900);
    if (!credentials.identifier.trim() || credentials.password.length < 6) {
      throw new ApiError("Invalid email/username or password.", 401);
    }
    // Demo credential gate — never compares real secrets client-side in prod.
    const user = buildDemoUser();
    const now = Date.now();
    return {
      user,
      session: {
        // Ephemeral demo token — kept in memory only, never persisted.
        token: `demo.${btoa(user.id + ":" + now).replace(/=+$/, "")}`,
        issuedAt: now,
        expiresAt: now + 1000 * 60 * 60 * 8,
      },
    };
  },

  async register(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<{ user: User; session: Session }> {
    await delay(null, 1200);
    if (config.demoMode) {
      const user = buildDemoUser(payload.fullName || "New Trader");
      const now = Date.now();
      return {
        user: { ...user, email: payload.email, phone: payload.phone, id: "BX000001" },
        session: {
          token: `demo.${btoa(user.id + ":" + now).replace(/=+$/, "")}`,
          issuedAt: now,
          expiresAt: now + 1000 * 60 * 60 * 8,
        },
      };
    }
    throw new ApiError("Registration backend is not connected.", 501);
  },

  async logout(): Promise<void> {
    await delay(null, 300);
  },
};

/* ================= marketService ================= */
export const marketService = {
  async getCandles(symbol: string, interval: Interval): Promise<Candle[]> {
    await delay(null, 500);
    return buildCandles(symbol, interval);
  },

  async getOrderBook(symbol: string, midPrice: number): Promise<OrderBookSnapshot> {
    await delay(null, 350);
    return buildOrderBook(midPrice, symbol.length * 7);
  },
};

/* ================= walletService ================= */
export const walletService = {
  /** Simulates a deposit — records a demo transaction, moves no funds. */
  async deposit(amount: number, asset: string): Promise<Transaction> {
    await delay(null, 900);
    return {
      id: `BX${Math.floor(Math.random() * 900000 + 100000)}D`,
      type: "deposit",
      asset,
      amount,
      usdValue: amount * (asset === "USDT" ? 1 : 1),
      date: new Date().toISOString(),
      status: "completed",
      description: "Simulated deposit (demo mode)",
    };
  },

  /** Simulates a withdrawal — records a demo transaction, moves no funds. */
  async withdraw(amount: number, asset: string): Promise<Transaction> {
    await delay(null, 1100);
    return {
      id: `BX${Math.floor(Math.random() * 900000 + 100000)}W`,
      type: "withdraw",
      asset,
      amount,
      usdValue: amount,
      date: new Date().toISOString(),
      status: "pending",
      description: "Simulated withdrawal (demo mode)",
    };
  },

  /** Simulates a transfer — records a demo transaction, moves no funds. */
  async transfer(amount: number, asset: string): Promise<Transaction> {
    await delay(null, 900);
    return {
      id: `BX${Math.floor(Math.random() * 900000 + 100000)}T`,
      type: "transfer",
      asset,
      amount,
      usdValue: amount,
      date: new Date().toISOString(),
      status: "completed",
      description: "Simulated transfer (demo mode)",
    };
  },
};

/* ================= tradingService ================= */
export interface SimulatedOrderResult {
  ok: boolean;
  message: string;
  tx?: Transaction;
}

export const tradingService = {
  /**
   * Simulates placing an order in demo mode. NO order is executed on any
   * exchange — this only produces UI feedback and a demo activity record.
   */
  async placeOrder(params: {
    symbol: string;
    side: OrderSide;
    orderType: OrderType;
    amount: number;
    price: number;
    total: number;
  }): Promise<SimulatedOrderResult> {
    await delay(null, 900);
    const tx: Transaction = {
      id: `BX${Math.floor(Math.random() * 900000 + 100000)}X`,
      type: "trade",
      asset: params.symbol,
      amount: params.amount,
      usdValue: params.total,
      date: new Date().toISOString(),
      status: "completed",
      description: `Demo ${params.orderType} ${params.side} order — simulated`,
    };
    return {
      ok: true,
      message: `Demo order recorded — ${params.side.toUpperCase()} ${params.amount} ${params.symbol} (simulated, no funds moved)`,
      tx,
    };
  },
};

/* ================= transactionService ================= */
export const transactionService = {
  async list(): Promise<Transaction[]> {
    await delay(null, 400);
    return [];
  },
};

/* ================= statisticsService ================= */
export const statisticsService = {
  async getStats(): Promise<TradingStats> {
    await delay(null, 500);
    return buildTradingStats();
  },
  async getSeries(period: "daily" | "weekly" | "monthly" | "yearly") {
    await delay(null, 450);
    return buildStatsSeries(period);
  },
};

/* ================= notificationService ================= */
export const notificationService = {
  async list(): Promise<AppNotification[]> {
    await delay(null, 300);
    return buildNotifications();
  },
};
