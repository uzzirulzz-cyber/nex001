"use client";

/**
 * Market store — demo market snapshot + simulated live ticker.
 * Prices are SAMPLE data. In production, `marketService` would subscribe to
 * an authorized websocket feed instead of the local tick simulator.
 */

import { create } from "zustand";
import type { MarketAsset } from "@/types";
import { buildMarketAssets, tickAsset } from "@/lib/mock-data";

interface MarketState {
  assets: MarketAsset[];
  lastTick: number;
  setAssets: (assets: MarketAsset[]) => void;
  tick: () => void;
  toggleFavorite: (symbol: string) => void;
}

export const useMarketStore = create<MarketState>((set) => ({
  assets: buildMarketAssets(),
  lastTick: Date.now(),
  setAssets: (assets) => set({ assets, lastTick: Date.now() }),
  tick: () =>
    set((state) => ({
      assets: state.assets.map((a) => {
        const { price, change24h } = tickAsset(a);
        return { ...a, price, change24h, sparkline: [...a.sparkline.slice(1), price] };
      }),
      lastTick: Date.now(),
    })),
  toggleFavorite: (symbol) =>
    set((state) => ({
      assets: state.assets.map((a) =>
        a.symbol === symbol ? { ...a, favorite: !a.favorite } : a
      ),
    })),
}));
