/**
 * BlockExchange.buzz — runtime configuration.
 *
 * DEMO MODE: when enabled, every balance, order, deposit, withdrawal and
 * transfer shown in the interface is SAMPLE data. No real funds move and no
 * financial transaction is ever executed. A real, authorized backend can be
 * connected later by swapping the mock services in `src/services` — the UI
 * layer never calls an API directly.
 */

export const config = {
  brand: {
    name: "blockexchange.buzz",
    shortName: "BX",
    tagline: "Trade. Exchange. Grow.",
  },
  /** Global demo switch — displayed as a badge throughout the app. */
  demoMode: true,
  /** API base URL (used only by the real service layer when it is connected). */
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
  /** Simulated market data refresh interval (ms). Demo only. */
  marketTickMs: 3200,
  /** Simulated latency for mock service calls (ms). */
  simulatedLatencyMs: 420,
} as const;

export type AppConfig = typeof config;
