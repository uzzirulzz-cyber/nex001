"use client";

/**
 * NotificationsView — notification center with categories, read/unread
 * state, mark-as-read, mark-all and delete. Demo notifications.
 */

import { useState } from "react";
import {
  Bell,
  CheckCheck,
  LineChart,
  Settings2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoBadge, EmptyState } from "@/components/common/ui-bits";
import { useNotificationStore, CATEGORY_META, unreadCount } from "@/stores/notification-store";
import { formatRelativeTime } from "@/lib/format";
import type { NotificationCategory } from "@/types";
import { cn } from "@/lib/utils";

const TABS: { key: NotificationCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "security", label: "Security" },
  { key: "account", label: "Account" },
  { key: "market", label: "Market" },
  { key: "system", label: "System" },
];

const CATEGORY_ICONS: Record<NotificationCategory, typeof Bell> = {
  security: ShieldCheck,
  account: CheckCheck,
  market: LineChart,
  system: Settings2,
};

export function NotificationsView() {
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotificationStore();
  const [tab, setTab] = useState<NotificationCategory | "all">("all");

  const filtered =
    tab === "all" ? notifications : notifications.filter((n) => n.category === tab);
  const unread = unreadCount(notifications);

  return (
    <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Notifications</h2>
          <p className="text-xs text-muted-foreground">
            {unread > 0 ? `${unread} unread` : "All caught up"} · demo alerts
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <DemoBadge compact />
          <Button
            variant="outline"
            size="sm"
            onClick={markAllAsRead}
            disabled={unread === 0}
            className="h-9 gap-2 rounded-xl border-white/[0.1] bg-white/[0.03] text-xs font-semibold hover:border-[#8B7CF7]/40"
          >
            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Mark all read
          </Button>
        </div>
      </div>

      {/* Category tabs */}
      <div className="animate-fade-up flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
              tab === t.key
                ? "border-[#8B7CF7]/50 bg-[#6C5CE7]/15 text-[#C9C1FF]"
                : "border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-slate-200"
            )}
            aria-pressed={tab === t.key}
          >
            {t.label}
            {t.key !== "all" && (
              <span className="ml-1.5 text-[10px] text-muted-foreground">
                {notifications.filter((n) => n.category === t.key).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notification list */}
      <section aria-label="Notification list" className="animate-fade-up-stagger-1 space-y-2.5">
        {filtered.length === 0 ? (
          <EmptyState
            title="No notifications"
            message="You're all caught up in this category."
          />
        ) : (
          filtered.map((n) => {
            const meta = CATEGORY_META[n.category];
            const Icon = CATEGORY_ICONS[n.category];
            return (
              <article
                key={n.id}
                className={cn(
                  "group glass-panel flex items-start gap-3.5 rounded-2xl p-4 transition-all hover:border-[#8B7CF7]/25",
                  !n.read && "border-l-[3px] border-l-[#6C5CE7]"
                )}
                aria-label={`${n.title} — ${meta.label} notification, ${n.read ? "read" : "unread"}`}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: `${meta.color}1A`, color: meta.color }}
                >
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={cn("text-sm", n.read ? "font-medium text-slate-200" : "font-bold text-white")}>
                      {n.title}
                    </h3>
                    <span
                      className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                      style={{ background: `${meta.color}16`, color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-[#6C5CE7]" aria-label="Unread" />}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{n.description}</p>
                  <p className="mt-1.5 text-[10px] text-muted-foreground/70">
                    {formatRelativeTime(n.timestamp)}
                  </p>
                </div>

                <div className="flex shrink-0 gap-1 opacity-60 transition-opacity group-hover:opacity-100">
                  {!n.read && (
                    <button
                      onClick={() => markAsRead(n.id)}
                      className="rounded-lg p-2 text-[#A99CFF] transition-colors hover:bg-[#6C5CE7]/12"
                      aria-label={`Mark "${n.title}" as read`}
                      title="Mark as read"
                    >
                      <CheckCheck className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(n.id)}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-[#FF4757]/12 hover:text-[#FF6B7A]"
                    aria-label={`Delete "${n.title}"`}
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
