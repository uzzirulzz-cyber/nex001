"use client";

/**
 * Notifications store — demo notification center state.
 */

import { create } from "zustand";
import type { AppNotification, NotificationCategory } from "@/types";
import { buildNotifications } from "@/lib/mock-data";

interface NotificationState {
  notifications: AppNotification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  push: (n: AppNotification) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: buildNotifications(),
  markAsRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),
  markAllAsRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
  deleteNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
  push: (n) => set((s) => ({ notifications: [n, ...s.notifications] })),
}));

export function unreadCount(list: AppNotification[]): number {
  return list.filter((n) => !n.read).length;
}

export const CATEGORY_META: Record<
  NotificationCategory,
  { label: string; color: string }
> = {
  security: { label: "Security", color: "#ef4444" },
  account: { label: "Account", color: "#4f46ff" },
  market: { label: "Market", color: "#22c55e" },
  system: { label: "System", color: "#06b6d4" },
};
