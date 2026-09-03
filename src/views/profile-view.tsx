"use client";

/**
 * ProfileView — account overview: avatar, details, connected accounts,
 * activity stats, plus quick links to security/notifications/settings/logout.
 * Demo profile data.
 */

import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  ChevronRight,
  Link2,
  LogOut,
  Mail,
  Phone,
  Settings,
  ShieldCheck,
  TrendingUp,
  BadgeCheck,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuthStore } from "@/stores/auth-store";
import { useAppStore } from "@/stores/app-store";
import { useWalletStore } from "@/stores/wallet-store";
import { useMarketStore } from "@/stores/market-store";
import { formatUsd } from "@/lib/format";
import type { Route } from "@/types";
import { cn } from "@/lib/utils";

function LinkRow({
  icon: Icon,
  title,
  description,
  route,
  tint,
}: {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
  route?: Route;
  tint: string;
}) {
  const { navigate } = useAppStore();
  const { logout } = useAuthStore();
  const isLogout = title === "Logout";

  const content = (
    <button
      onClick={() => {
        if (isLogout) return; // dialog handles logout confirmation
        if (route) navigate(route);
      }}
      className={cn(
        "group flex w-full items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-left transition-all hover:border-[#8B7CF7]/30 hover:bg-white/[0.04]",
        isLogout && "hover:border-[#FF4757]/35"
      )}
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        style={{ background: `${tint}1A`, color: tint, boxShadow: `0 0 18px ${tint}33` }}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-sm font-semibold text-white", isLogout && "text-[#FF6B7A]")}>
          {title}
        </span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
      <ChevronRight
        className={cn(
          "h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5",
          isLogout && "text-[#FF6B7A]/70"
        )}
        aria-hidden="true"
      />
    </button>
  );

  if (isLogout) {
    return (
      <AlertDialog>
        <AlertDialogTrigger asChild>{content}</AlertDialogTrigger>
        <AlertDialogContent className="glass-panel-strong rounded-2xl border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Log out of BlockExchange.buzz?</AlertDialogTitle>
            <AlertDialogDescription>
              Your demo session will end. Sample data will reload next time you sign in.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-white/10 bg-white/[0.03]">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                logout();
                navigate("login");
              }}
              className="rounded-xl bg-gradient-to-r from-[#DC2626] to-[#FF4757] text-white"
            >
              Log out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }
  return content;
}

export function ProfileView() {
  const { user } = useAuthStore();
  const { navigate } = useAppStore();
  const { transactions, walletAssets } = useWalletStore();
  const { assets } = useMarketStore();
  const totalValue = walletAssets.reduce((s, a) => s + a.usdValue, 0);
  const totalTrades = transactions.filter((t) => t.type === "trade").length + 548;

  return (
    <div className="mx-auto max-w-5xl space-y-4 sm:space-y-6">
      {/* Profile header card */}
      <section aria-label="Profile" className="glass-panel animate-fade-up relative overflow-hidden rounded-3xl p-5 sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#6C5CE7]/16 blur-3xl" />
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-gradient text-2xl font-bold text-white ring-4 ring-[#6C5CE7]/30">
              {user?.avatarInitials ?? "BX"}
            </span>
            {user?.verified && (
              <span
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0E17] text-[#00E5B0]"
                title="Verified demo account"
              >
                <BadgeCheck className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold tracking-tight text-white">{user?.fullName}</h2>
              <span className="rounded-full bg-[#6C5CE7]/14 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A99CFF]">
                {user?.tier} tier
              </span>
            </div>
            <p className="font-mono text-xs text-muted-foreground">{user?.id}</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#A99CFF]" aria-hidden="true" />
                {user?.email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#A99CFF]" aria-hidden="true" />
                {user?.phone}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Account details + activity stats */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <section aria-label="Account details" className="glass-panel animate-fade-up-stagger-1 rounded-3xl p-5">
          <h3 className="text-sm font-semibold text-white">Account Details</h3>
          <dl className="mt-3 space-y-3 text-sm">
            {[
              ["Full name", user?.fullName ?? "—"],
              ["Email", user?.email ?? "—"],
              ["Phone", user?.phone ?? "—"],
              ["User ID", user?.id ?? "—"],
              ["Verification", "Verified (demo)"],
              ["Joined", new Date(user?.joinedAt ?? Date.now()).toLocaleDateString("en-US", { month: "long", year: "numeric" })],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between border-b border-white/[0.05] pb-2.5 last:border-0">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="max-w-[60%] truncate text-right text-xs font-medium text-slate-100">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-label="Activity and statistics" className="glass-panel animate-fade-up-stagger-1 rounded-3xl p-5">
          <h3 className="text-sm font-semibold text-white">Activity & Statistics</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[
              { label: "Portfolio value", value: formatUsd(totalValue), icon: TrendingUp, tint: "#00D09C" },
              { label: "Total trades", value: `${totalTrades}`, icon: ArrowLeftRight, tint: "#6C5CE7" },
              { label: "Watchlist assets", value: `${assets.filter((a) => a.favorite).length}`, icon: BarChart3, tint: "#4D9FFF" },
              { label: "Transactions", value: `${transactions.length}`, icon: TrendingUp, tint: "#9B8CFF" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl"
                  style={{ background: `${s.tint}1A`, color: s.tint }}
                >
                  <s.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="mt-2 text-lg font-bold tabular-nums text-white">{s.value}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {s.label}
                </p>
                <p className="mt-0.5 text-[9px] uppercase tracking-wider text-muted-foreground/60">demo data</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Connected accounts */}
      <section aria-label="Connected accounts" className="glass-panel animate-fade-up-stagger-2 rounded-3xl p-5">
        <h3 className="text-sm font-semibold text-white">Connected Accounts</h3>
        <div className="mt-3 space-y-2.5">
          {[
            { name: "Google", handle: "demo.alex@gmail.com", connected: true, tint: "#6C5CE7" },
            { name: "Wallet Connect", handle: "0x4f2…b81d", connected: true, tint: "#4D9FFF" },
            { name: "Twitter / X", handle: "Not connected", connected: false, tint: "#8892A4" },
          ].map((acc) => (
            <div
              key={acc.name}
              className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
            >
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: `${acc.tint}1A`, color: acc.tint }}
              >
                <Link2 className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{acc.name}</p>
                <p className="truncate text-xs text-muted-foreground">{acc.handle}</p>
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                  acc.connected
                    ? "bg-[#00D09C]/12 text-[#00E5B0]"
                    : "bg-white/[0.04] text-muted-foreground"
                )}
              >
                {acc.connected ? "Connected" : "Not linked"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Quick links */}
      <section aria-label="Account shortcuts" className="animate-fade-up-stagger-3 grid gap-2.5 sm:grid-cols-2">
        <LinkRow
          icon={ShieldCheck}
          tint="#00D09C"
          title="Privacy & Security"
          description="Password, 2FA, sessions and login history"
          route="security"
        />
        <LinkRow
          icon={Bell}
          tint="#4D9FFF"
          title="Notifications"
          description="Manage alerts for security, account and markets"
          route="notifications"
        />
        <LinkRow
          icon={Settings}
          tint="#6C5CE7"
          title="Settings"
          description="Currency, preferences and notification channels"
          route="settings"
        />
        <LinkRow
          icon={LogOut}
          tint="#FF4757"
          title="Logout"
          description="End your demo session"
        />
      </section>
    </div>
  );
}
