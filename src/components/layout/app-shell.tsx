"use client";

/**
 * AppShell — desktop fixed sidebar + topbar + scrollable main content,
 * mobile bottom navigation with a floating glowing Trade button.
 */

import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  ChevronLeft,
  Gauge,
  Home,
  LineChart,
  LogOut,
  Search,
  Settings,
  ShieldCheck,
  User as UserIcon,
  CandlestickChart,
  ArrowLeftRight,
  CircleHelp,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/stores/app-store";
import { useAuthStore } from "@/stores/auth-store";
import { useNotificationStore, unreadCount } from "@/stores/notification-store";
import { BrandLogo, LogoMarkOnly } from "@/components/brand/logo";
import { DemoBadge } from "@/components/common/ui-bits";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import type { Route } from "@/types";
import { cn } from "@/lib/utils";
interface NavItem {
  route: Route;
  label: string;
  icon: typeof Home;
}

const MAIN_NAV: NavItem[] = [
  { route: "dashboard", label: "Home", icon: Home },
  { route: "markets", label: "Markets", icon: LineChart },
  { route: "trade", label: "Trade", icon: CandlestickChart },
  { route: "wallet", label: "Wallet", icon: Gauge },
  { route: "statistics", label: "Statistics", icon: LineChart },
  { route: "profile", label: "Profile", icon: UserIcon },
];

const SECONDARY_NAV: NavItem[] = [
  { route: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { route: "security", label: "Security", icon: ShieldCheck },
  { route: "notifications", label: "Notifications", icon: Bell },
  { route: "settings", label: "Settings", icon: Settings },
  { route: "support", label: "Support", icon: CircleHelp },
];

/* ============ Sidebar (desktop) ============ */
function SidebarNavButton({
  item,
  collapsed,
}: {
  item: NavItem;
  collapsed: boolean;
}) {
  const { route, navigate } = useAppStore();
  const active = route === item.route;
  const Icon = item.icon;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={() => navigate(item.route)}
          aria-current={active ? "page" : undefined}
          className={cn(
            "group relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
            collapsed && "justify-center px-0",
            active
              ? "bg-brand-gradient text-white shadow-[0_8px_24px_-8px_rgba(108,92,231,0.75)]"
              : "text-muted-foreground hover:bg-white/[0.04] hover:text-slate-100"
          )}
        >
          {active && (
            <motion.span
              layoutId="nav-active"
              className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-white/70"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <Icon
            className={cn(
              "h-[18px] w-[18px] shrink-0 transition-all",
              active && "text-white drop-shadow-[0_0_8px_rgba(139,124,247,0.9)]",
              !active && "group-hover:text-slate-200"
            )}
            aria-hidden="true"
          />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </button>
      </TooltipTrigger>
      {collapsed && (
        <TooltipContent side="right" className="glass-panel-strong border-white/10">
          {item.label}
        </TooltipContent>
      )}
    </Tooltip>
  );
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, navigate } = useAppStore();
  const { user, logout } = useAuthStore();

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/[0.06] bg-[#0D1019]/90 backdrop-blur-xl transition-[width] duration-300 lg:flex",
        sidebarCollapsed ? "w-[76px]" : "w-64"
      )}
      aria-label="Primary navigation"
    >
      <div className={cn("flex h-16 items-center px-4", sidebarCollapsed && "justify-center px-0")}>
        <button
          onClick={() => navigate("dashboard")}
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Go to dashboard"
        >
          {sidebarCollapsed ? (
            <LogoMarkOnly size={34} />
          ) : (
            <BrandLogo size={34} />
          )}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="mb-2 space-y-1">
          {!sidebarCollapsed && (
            <p className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">
              Menu
            </p>
          )}
          {MAIN_NAV.map((item) => (
            <SidebarNavButton key={item.route} item={item} collapsed={sidebarCollapsed} />
          ))}
        </div>
        <div className="mb-2 space-y-1">
          {!sidebarCollapsed && (
            <p className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">
              Account
            </p>
          )}
          {SECONDARY_NAV.map((item) => (
            <SidebarNavButton key={item.route} item={item} collapsed={sidebarCollapsed} />
          ))}
        </div>
      </nav>

      <div className={cn("space-y-3 border-t border-white/[0.06] p-3", sidebarCollapsed && "px-2")}>
        <button
          onClick={() => {
            logout();
            navigate("login");
          }}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#FF6B7A]/80 transition-colors hover:bg-[#FF4757]/10 hover:text-[#FF6B7A]",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
          {!sidebarCollapsed && <span>Logout</span>}
        </button>
        {user && !sidebarCollapsed && (
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white ring-2 ring-[#8B7CF7]/45">
              {user.avatarInitials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user.fullName}</p>
              <p className="truncate text-[10px] text-muted-foreground">{user.id}</p>
            </div>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className={cn(
            "flex w-full items-center justify-center rounded-lg py-2 text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-slate-200",
            !sidebarCollapsed && "gap-2 text-xs"
          )}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <>
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

/* ============ TopBar ============ */
export function TopBar() {
  const { route, navigate, searchOpen, setSearchOpen } = useAppStore();
  const { user } = useAuthStore();
  const { notifications } = useNotificationStore();
  const unread = unreadCount(notifications);
  const [query, setQuery] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);

  const title: Partial<Record<Route, string>> = {
    dashboard: "Dashboard",
    markets: "Markets",
    trade: "Trade",
    wallet: "Wallet",
    statistics: "Statistics",
    transactions: "Transactions",
    profile: "Profile",
    settings: "Settings",
    security: "Security Center",
    notifications: "Notifications",
    support: "Support",
  };

  return (
    <header
      className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0B0E17]/80 backdrop-blur-xl"
      role="banner"
    >
      <div className="flex h-16 items-center gap-3 px-4 sm:gap-4 sm:px-6">
        {/* Mobile logo */}
        <button
          onClick={() => navigate("dashboard")}
          className="lg:hidden"
          aria-label="Go to dashboard"
        >
          <LogoMarkOnly size={32} />
        </button>

        {/* Title / welcome */}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
            {title[route] ?? "Dashboard"}
          </h1>
          {route === "dashboard" && (
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              Welcome back, <span className="text-slate-200">{user?.fullName ?? "Trader"}</span>
            </p>
          )}
        </div>

        {/* Search (desktop) */}
        <div className="relative hidden md:block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            placeholder="Search markets…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (route !== "markets") navigate("markets");
              setSearchOpen(true);
            }}
            className="h-9 w-44 rounded-xl border-white/[0.08] bg-white/[0.03] pl-9 text-sm text-slate-200 placeholder:text-muted-foreground/70 focus-visible:ring-[#8B7CF7]/50 lg:w-56"
            aria-label="Search markets"
          />
        </div>

        {/* Mobile search toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden text-muted-foreground hover:text-white"
          onClick={() => setMobileSearch((v) => !v)}
          aria-label={mobileSearch ? "Close search" : "Open search"}
        >
          <Search className="h-5 w-5" aria-hidden="true" />
        </Button>

        {/* Demo badge */}
        <div className="hidden sm:block">
          <DemoBadge />
        </div>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-white"
          onClick={() => navigate("notifications")}
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gradient px-1 text-[9px] font-bold text-white shadow-[0_0_10px_rgba(108,92,231,0.8)]">
              {unread}
            </span>
          )}
        </Button>

        {/* Profile */}
        <button
          onClick={() => navigate("profile")}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white ring-2 ring-[#8B7CF7]/45 transition-transform hover:scale-105"
          aria-label="Open profile"
        >
          {user?.avatarInitials ?? "BX"}
        </button>
      </div>

      {/* Mobile search bar */}
      <AnimatePresence>
        {mobileSearch && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/[0.06] px-4 py-3 md:hidden"
          >
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                autoFocus
                placeholder="Search markets…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (route !== "markets") navigate("markets");
                }}
                className="h-10 rounded-xl border-white/[0.08] bg-white/[0.03] pl-9"
                aria-label="Search markets"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ============ Mobile bottom navigation ============ */
export function MobileNavigation() {
  const { route, navigate } = useAppStore();
  const { user, logout } = useAuthStore();

  const items: { route: Route; label: string; icon: typeof Home }[] = [
    { route: "dashboard", label: "Home", icon: Home },
    { route: "markets", label: "Markets", icon: LineChart },
    { route: "wallet", label: "Wallet", icon: Gauge },
    { route: "profile", label: "Profile", icon: UserIcon },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto max-w-lg px-4 pb-safe">
        <div className="relative -translate-y-3 rounded-[28px] border border-white/[0.08] bg-[#151A28]/85 px-2 py-2 shadow-[0_-8px_32px_rgba(11, 14, 23,0.6)] backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            {items.slice(0, 2).map((item) => (
              <MobileNavItem key={item.route} item={item} />
            ))}

            {/* Floating glowing Trade button — violet gradient + halo ring */}
            <button
              onClick={() => navigate("trade")}
              className="absolute left-1/2 top-[-26px] flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-brand-gradient text-white ring-4 ring-[#0B0E17] transition-transform active:scale-95 animate-pulse-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99CFF]"
              aria-label="Trade — open exchange"
              aria-current={route === "trade" ? "page" : undefined}
            >
              <ArrowLeftRight className="h-6 w-6" aria-hidden="true" />
            </button>

            {items.slice(2).map((item) => (
              <MobileNavItem key={item.route} item={item} />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

function MobileNavItem({ item }: { item: { route: Route; label: string; icon: typeof Home } }) {
  const { route, navigate } = useAppStore();
  const active = route === item.route;
  const Icon = item.icon;
  return (
    <button
      onClick={() => navigate(item.route)}
      className={cn(
        "flex w-16 flex-col items-center gap-1 rounded-2xl py-1.5 transition-colors",
        active ? "text-[#8B7CF7]" : "text-[#8892A4]"
      )}
      aria-current={active ? "page" : undefined}
    >
      <span
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full transition-all",
          active && "bg-brand-gradient-soft"
        )}
      >
        <Icon
          className={cn(
            "h-5 w-5",
            active && "text-[#8B7CF7] drop-shadow-[0_0_8px_rgba(139, 124, 247,0.8)]"
          )}
          aria-hidden="true"
        />
      </span>
      <span className={cn("text-[10px] font-medium", active && "font-semibold")}>{item.label}</span>
    </button>
  );
}

/* ============ AppShell wrapper ============ */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { route, goBack, sidebarCollapsed } = useAppStore();
  const showBack = route !== "dashboard";

  return (
    <TooltipProvider delayDuration={120}>
      <div className="bg-app min-h-screen">
        <Sidebar />
        <div
          className={cn(
            "flex min-h-screen flex-col transition-[padding] duration-300",
            sidebarCollapsed ? "lg:pl-[76px]" : "lg:pl-64"
          )}
        >
          <TopBar />
          <main
            className="flex-1 px-4 pb-28 pt-5 sm:px-6 lg:pb-10"
            id="main-content"
            role="main"
          >
            {showBack && (
              <button
                onClick={goBack}
                className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
            )}
            {children}
          </main>
        </div>
        <MobileNavigation />
      </div>
    </TooltipProvider>
  );
}
