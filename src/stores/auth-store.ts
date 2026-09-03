"use client";

/**
 * Auth store — demo session management.
 *
 * ⚠️ SECURITY: this demo keeps the session in memory only. No passwords,
 * tokens or sensitive material are ever written to localStorage. A production
 * deployment must replace `authService` with a hardened backend (httpOnly
 * cookie sessions + CSRF protection).
 */

import { create } from "zustand";
import type { Session, User } from "@/types";

interface AuthState {
  user: User | null;
  session: Session | null;
  authError: string | null;
  pending: boolean;
  setPending: (pending: boolean) => void;
  setAuthError: (error: string | null) => void;
  login: (user: User, session: Session) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  authError: null,
  pending: false,
  setPending: (pending) => set({ pending }),
  setAuthError: (authError) => set({ authError }),
  login: (user, session) => set({ user, session, authError: null, pending: false }),
  logout: () => set({ user: null, session: null, authError: null, pending: false }),
}));
