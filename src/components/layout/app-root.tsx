"use client";

/**
 * AppRoot — top-level client application.
 * - Provides the TanStack Query context (server-state cache)
 * - Gates public (login/register) vs authenticated views
 * - Renders the AppShell + active view
 *
 * The sandbox serves a single route, so navigation is an in-app view
 * switch driven by `useAppStore` (no page reloads, instant transitions).
 */

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useAppStore } from "@/stores/app-store";
import { useAuthStore } from "@/stores/auth-store";
import { AppShell } from "@/components/layout/app-shell";
import { LoginView } from "@/components/auth/login-form";
import { RegisterView } from "@/components/auth/register-form";
import { DashboardView } from "@/views/dashboard-view";
import { MarketsView } from "@/views/markets-view";
import { TradeView } from "@/views/trade-view";
import { WalletView } from "@/views/wallet-view";
import { StatisticsView } from "@/views/statistics-view";
import { TransactionsView } from "@/views/transactions-view";
import { ProfileView } from "@/views/profile-view";
import { SecurityView } from "@/views/security-view";
import { NotificationsView } from "@/views/notifications-view";
import { SettingsView } from "@/views/settings-view";
import { SupportView } from "@/views/support-view";

function AppRouter() {
  const { route } = useAppStore();
  const { user } = useAuthStore();
  const reduce = useReducedMotion();

  // Public gate: unauthenticated users only see login/register.
  if (!user) {
    return route === "register" ? <RegisterView /> : <LoginView />;
  }

  const views: Record<string, React.ReactNode> = {
    dashboard: <DashboardView />,
    markets: <MarketsView />,
    trade: <TradeView />,
    wallet: <WalletView />,
    statistics: <StatisticsView />,
    transactions: <TransactionsView />,
    profile: <ProfileView />,
    security: <SecurityView />,
    notifications: <NotificationsView />,
    settings: <SettingsView />,
    support: <SupportView />,
    login: <DashboardView />,
    register: <DashboardView />,
  };

  const view = views[route] ?? <DashboardView />;

  return (
    <AppShell>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={route}
          initial={reduce ? undefined : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {view}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}

export function AppRoot() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 30_000,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>
  );
}
