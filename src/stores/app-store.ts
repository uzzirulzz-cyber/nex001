"use client";

/**
 * App store — client-side router (SPA views), shell state and non-sensitive
 * UI preferences. The sandbox exposes a single route, so navigation is handled
 * as a view switch with a history stack.
 */

import { create } from "zustand";
import type { Route } from "@/types";

interface AppState {
  route: Route;
  previousRoute: Route | null;
  /** trade pair symbol selected from markets/watchlist */
  tradeSymbol: string | null;
  sidebarCollapsed: boolean;
  searchOpen: boolean;
  balanceHidden: boolean;
  navigate: (route: Route, opts?: { symbol?: string }) => void;
  goBack: () => void;
  toggleSidebar: () => void;
  setSearchOpen: (open: boolean) => void;
  toggleBalanceHidden: () => void;
}

const PUBLIC_ROUTES: Route[] = ["login", "register"];

export const useAppStore = create<AppState>((set, get) => ({
  route: "login",
  previousRoute: null,
  tradeSymbol: "BTC",
  sidebarCollapsed: false,
  searchOpen: false,
  balanceHidden: false,
  navigate: (route, opts) => {
    const current = get().route;
    set({
      route,
      previousRoute: current !== route ? current : get().previousRoute,
      tradeSymbol: opts?.symbol ?? get().tradeSymbol,
      searchOpen: false,
    });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  },
  goBack: () => {
    const { previousRoute, route } = get();
    if (previousRoute) set({ route: previousRoute, previousRoute: null });
    else if (route === "register") set({ route: "login", previousRoute: null });
    else set({ route: "dashboard", previousRoute: null });
  },
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSearchOpen: (open) => set({ searchOpen: open }),
  toggleBalanceHidden: () => set((s) => ({ balanceHidden: !s.balanceHidden })),
}));

export { PUBLIC_ROUTES };
