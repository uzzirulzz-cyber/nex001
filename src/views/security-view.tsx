"use client";

/**
 * SecurityView — Security Center: password, 2FA, active sessions, login
 * history, device management and security notifications. Sensitive actions
 * use confirmation dialogs. All data is DEMO/SAMPLE.
 */

import { useState } from "react";
import {
  Clock,
  Key,
  Laptop,
  LogIn,
  MonitorSmartphone,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Bell,
  Check,
  Globe,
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
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/common/ui-bits";
import { useSettingsStore } from "@/stores/settings-store";
import { useToast } from "@/hooks/use-toast";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const LOGIN_HISTORY = [
  { device: "Chrome · macOS", location: "Singapore, SG", time: new Date(Date.now() - 12 * 60000).toISOString(), current: true, ip: "103.24.11.•••" },
  { device: "BlockExchange iOS app", location: "Singapore, SG", time: new Date(Date.now() - 26 * 3600_000).toISOString(), current: false, ip: "103.24.11.•••" },
  { device: "Firefox · Windows", location: "Berlin, DE", time: new Date(Date.now() - 6 * 24 * 3600_000).toISOString(), current: false, ip: "89.15.220.•••" },
];

function StatusCard({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string;
  tone: "good" | "warn";
  icon: typeof ShieldCheck;
}) {
  return (
    <div className="glass-panel glass-card-hover rounded-3xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-xl",
            tone === "good" ? "bg-[#22C55E]/12 text-[#4ADE80]" : "bg-[#F59E0B]/12 text-[#FBBF24]"
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p
        className={cn(
          "mt-2 text-xl font-bold",
          tone === "good" ? "text-[#4ADE80]" : "text-[#FBBF24]"
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground/70">demo status</p>
    </div>
  );
}

function SecurityRow({
  icon: Icon,
  title,
  description,
  tint,
  action,
}: {
  icon: typeof Key;
  title: string;
  description: string;
  tint: string;
  action: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 transition-colors hover:border-[#6366F1]/25">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        style={{ background: `${tint}1A`, color: tint, boxShadow: `0 0 18px ${tint}33` }}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
}

export function SecurityView() {
  const { twoFactor, toggle } = useSettingsStore();
  const { toast } = useToast();
  const [pending2fa, setPending2fa] = useState(false);

  return (
    <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Security Center</h2>
          <p className="text-xs text-muted-foreground">Protect your account — demo environment</p>
        </div>
        <DemoBadge compact />
      </div>

      {/* Status overview */}
      <section aria-label="Security status" className="animate-fade-up grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatusCard label="Account Security" value="Strong" tone="good" icon={ShieldCheck} />
        <StatusCard label="Two-Factor Auth" value={twoFactor ? "Enabled" : "Disabled"} tone={twoFactor ? "good" : "warn"} icon={Key} />
        <StatusCard label="Active Sessions" value="2" tone="warn" icon={MonitorSmartphone} />
      </section>

      {/* Security features */}
      <section aria-label="Security features" className="glass-panel animate-fade-up-stagger-1 space-y-2.5 rounded-3xl p-4 sm:p-5">
        <h3 className="px-1 text-sm font-semibold text-white">Security Features</h3>

        <SecurityRow
          icon={Key}
          tint="#4F46FF"
          title="Password"
          description="Last changed 34 days ago. Use 12+ characters with mixed case, numbers and symbols."
          action={
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="h-9 rounded-xl border-white/[0.1] bg-white/[0.03] text-xs font-semibold hover:border-[#6366F1]/40">
                  Change
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="glass-panel-strong rounded-2xl border-white/10">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-white">Change your password?</AlertDialogTitle>
                  <AlertDialogDescription>
                    In demo mode this action only updates the interface state. A production
                    backend performs email verification and re-authentication before any
                    password change.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl border-white/10 bg-white/[0.03]">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="rounded-xl bg-brand-gradient text-white"
                    onClick={() =>
                      toast({
                        title: "Password change (demo)",
                        description: "Interface action recorded — no credentials were changed.",
                      })
                    }
                  >
                    Continue
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          }
        />

        <SecurityRow
          icon={Smartphone}
          tint="#06B6D4"
          title="Two-Factor Authentication"
          description="Require a time-based one-time code (TOTP) at every sign-in."
          action={
            <AlertDialog open={pending2fa} onOpenChange={setPending2fa}>
              <div className="flex items-center gap-2">
                <Switch
                  checked={twoFactor}
                  onCheckedChange={(v) => (v ? setPending2fa(true) : setPending2fa(true))}
                  aria-label="Toggle two-factor authentication"
                />
                <span className={cn("text-xs font-semibold", twoFactor ? "text-[#4ADE80]" : "text-muted-foreground")}>
                  {twoFactor ? "On" : "Off"}
                </span>
              </div>
              <AlertDialogContent className="glass-panel-strong rounded-2xl border-white/10">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-white">
                    {twoFactor ? "Disable two-factor authentication?" : "Enable two-factor authentication?"}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {twoFactor
                      ? "Disabling 2FA reduces your account security. This demo action only changes the interface state."
                      : "You would scan a QR code with your authenticator app. In demo mode the state toggles only."}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl border-white/10 bg-white/[0.03]">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="rounded-xl bg-brand-gradient text-white"
                    onClick={() => {
                      toggle("twoFactor");
                      toast({
                        title: twoFactor ? "2FA disabled (demo)" : "2FA enabled (demo)",
                        description: "Interface state updated — no authenticator was enrolled.",
                      });
                    }}
                  >
                    Confirm
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          }
        />

        <SecurityRow
          icon={MonitorSmartphone}
          tint="#8B5CF6"
          title="Device Management"
          description="Review devices that have accessed your account and revoke access."
          action={
            <Button
              variant="outline"
              className="h-9 rounded-xl border-white/[0.1] bg-white/[0.03] text-xs font-semibold hover:border-[#6366F1]/40"
              onClick={() =>
                toast({
                  title: "Device management (demo)",
                  description: "No other devices are enrolled in this demo session.",
                })
              }
            >
              Manage
            </Button>
          }
        />

        <SecurityRow
          icon={Bell}
          tint="#22C55E"
          title="Security Notifications"
          description="Get alerts for new logins, password changes and withdrawals."
          action={
            <div className="flex items-center gap-2">
              <Switch
                checked={true}
                onCheckedChange={() =>
                  toast({
                    title: "Security alerts (demo)",
                    description: "Alert preferences are sample state in this environment.",
                  })
                }
                aria-label="Toggle security notifications"
              />
              <span className="text-xs font-semibold text-[#4ADE80]">On</span>
            </div>
          }
        />
      </section>

      {/* Active sessions */}
      <section aria-label="Active sessions" className="glass-panel animate-fade-up-stagger-2 rounded-3xl p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-white">Active Sessions</h3>
        <div className="mt-3 space-y-2.5">
          {LOGIN_HISTORY.slice(0, 2).map((s) => (
            <div
              key={s.device}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4F46FF]/10 text-[#A5B4FC]">
                {s.device.includes("iOS") ? <Smartphone className="h-4.5 w-4.5" aria-hidden="true" /> : <Laptop className="h-4.5 w-4.5" aria-hidden="true" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  {s.device}
                  {s.current && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-[#22C55E]/12 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#4ADE80]">
                      <Check className="h-2.5 w-2.5" aria-hidden="true" /> This device
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {s.location} · {s.ip} · {formatRelativeTime(s.time)}
                </p>
              </div>
              {!s.current && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" className="h-8 rounded-lg px-3 text-xs font-semibold text-[#F87171] hover:bg-[#EF4444]/10">
                      Revoke
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="glass-panel-strong rounded-2xl border-white/10">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-white">Revoke this session?</AlertDialogTitle>
                      <AlertDialogDescription>
                        The device will be signed out immediately. Demo action — no real session exists.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-xl border-white/10 bg-white/[0.03]">Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        className="rounded-xl bg-gradient-to-r from-[#DC2626] to-[#EF4444] text-white"
                        onClick={() => toast({ title: "Session revoked (demo)" })}
                      >
                        Revoke
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Login history */}
      <section aria-label="Login history" className="glass-panel animate-fade-up-stagger-3 rounded-3xl p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-white">Login History</h3>
        <div className="mt-3 divide-y divide-white/[0.05]">
          {LOGIN_HISTORY.map((h) => (
            <div key={h.device} className="flex flex-wrap items-center gap-3 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.03] text-[#A5B4FC]">
                <LogIn className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-100">{h.device}</p>
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Globe className="h-3 w-3" aria-hidden="true" />
                  {h.location} · {h.ip}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-300">{formatRelativeTime(h.time)}</p>
                <p className="text-[10px] text-muted-foreground">demo record</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#06B6D4]/8 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-400">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" aria-hidden="true" />
          Sample login history — connect an authorized backend for real audit logs.
        </p>
      </section>
    </div>
  );
}
