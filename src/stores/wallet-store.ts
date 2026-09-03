"use client";

/**
 * Wallet store — DEMO portfolio + demo activity log.
 * All balances are sample data; deposits/withdrawals/transfers only append
 * simulated records — no real funds move.
 */

import { create } from "zustand";
import type { Transaction } from "@/types";
import { buildTransactions, buildWallet } from "@/lib/mock-data";

interface WalletState {
  walletAssets: ReturnType<typeof buildWallet>;
  transactions: Transaction[];
  addTransaction: (tx: Transaction) => void;
  clearDemoActivity: () => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  walletAssets: buildWallet(),
  transactions: buildTransactions(),
  addTransaction: (tx) => set((s) => ({ transactions: [tx, ...s.transactions] })),
  clearDemoActivity: () => set({ transactions: buildTransactions() }),
}));
