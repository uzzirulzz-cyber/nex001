"use client";

/**
 * Settings store — non-sensitive UI preferences only (persisted via
 * localStorage for convenience; contains no financial or auth data).
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface SettingsState {
  currency: "USD" | "EUR" | "GBP";
  priceAlerts: boolean;
  marketUpdates: boolean;
  securityAlerts: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  twoFactor: boolean;
  hideSmallBalances: boolean;
  setCurrency: (c: SettingsState["currency"]) => void;
  toggle: (key: Omit<keyof SettingsState, "currency" | "setCurrency" | "toggle">) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      currency: "USD",
      priceAlerts: true,
      marketUpdates: true,
      securityAlerts: true,
      emailNotifications: false,
      pushNotifications: true,
      twoFactor: true,
      hideSmallBalances: false,
      setCurrency: (currency) => set({ currency }),
      toggle: (key) => set((s) => ({ [key]: !s[key] })),
    }),
    {
      name: "bx-ui-preferences",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
