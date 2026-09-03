"use client";

/**
 * SettingsView — preferences: display currency, notification channels,
 * trading preferences. Non-sensitive UI state only (persisted locally).
 */

import { Bell, Globe, Sliders, Info } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DemoBadge } from "@/components/common/ui-bits";
import { useSettingsStore } from "@/stores/settings-store";

function SettingsGroup({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof Bell;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-panel rounded-3xl p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4F46FF]/12 text-[#A5B4FC]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="mt-4 space-y-1">{children}</div>
    </section>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.02]">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-100">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onToggle} aria-label={label} />
    </div>
  );
}

export function SettingsView() {
  const settings = useSettingsStore();

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-6">
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Settings</h2>
          <p className="text-xs text-muted-foreground">Preferences — stored locally, non-sensitive</p>
        </div>
        <DemoBadge compact />
      </div>

      <div className="animate-fade-up-stagger-1">
        <SettingsGroup
          icon={Globe}
          title="Display"
          description="Currency and interface preferences"
        >
          <div className="flex items-center justify-between gap-4 rounded-xl px-3 py-3">
            <div>
              <p className="text-sm font-medium text-slate-100">Display currency</p>
              <p className="text-xs text-muted-foreground">Balances are converted for display only (demo rates)</p>
            </div>
            <Select value={settings.currency} onValueChange={(v) => settings.setCurrency(v as "USD" | "EUR" | "GBP")}>
              <SelectTrigger className="w-[90px] rounded-xl border-white/[0.08] bg-white/[0.03]" aria-label="Display currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["USD", "EUR", "GBP"].map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ToggleRow
            label="Hide small balances"
            description="Assets under $1 (demo) are folded into the wallet list"
            checked={settings.hideSmallBalances}
            onToggle={() => settings.toggle("hideSmallBalances")}
          />
        </SettingsGroup>
      </div>

      <div className="animate-fade-up-stagger-2">
        <SettingsGroup
          icon={Bell}
          title="Notifications"
          description="Choose what you get alerted about"
        >
          <ToggleRow
            label="Price alerts"
            description="Watchlist moves beyond ±5% in 24h"
            checked={settings.priceAlerts}
            onToggle={() => settings.toggle("priceAlerts")}
          />
          <ToggleRow
            label="Market updates"
            description="Trending assets and volume spikes"
            checked={settings.marketUpdates}
            onToggle={() => settings.toggle("marketUpdates")}
          />
          <ToggleRow
            label="Security alerts"
            description="New logins and account changes"
            checked={settings.securityAlerts}
            onToggle={() => settings.toggle("securityAlerts")}
          />
          <ToggleRow
            label="Email notifications"
            description="Daily portfolio summary via email"
            checked={settings.emailNotifications}
            onToggle={() => settings.toggle("emailNotifications")}
          />
          <ToggleRow
            label="Push notifications"
            description="Real-time alerts on your devices"
            checked={settings.pushNotifications}
            onToggle={() => settings.toggle("pushNotifications")}
          />
        </SettingsGroup>
      </div>

      <div className="animate-fade-up-stagger-3">
        <SettingsGroup
          icon={Sliders}
          title="Trading"
          description="Order panel defaults (demo)"
        >
          <ToggleRow
            label="Confirm orders twice"
            description="Show a confirmation dialog before recording a demo order"
            checked={false}
            onToggle={() => {}}
          />
        </SettingsGroup>
      </div>

      <p className="animate-fade-up-stagger-4 flex items-start gap-2.5 rounded-2xl border border-[#06B6D4]/20 bg-[#06B6D4]/5 px-4 py-3.5 text-[11px] leading-relaxed text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22D3EE]" aria-hidden="true" />
        Settings are saved in your browser for convenience and contain no sensitive
        data. Authentication material is never stored client-side.
      </p>
    </div>
  );
}
