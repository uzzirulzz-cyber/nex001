"use client";

/**
 * LoginForm — demo authentication with client-side validation, loading,
 * error and success states. Passwords are never stored client-side; the
 * demo session is kept in memory only.
 */

import { useState } from "react";
import { Eye, EyeOff, Lock, LogIn, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthLayout } from "@/components/auth/auth-layout";
import { authService, ApiError } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";
import { useAppStore } from "@/stores/app-store";
import { useToast } from "@/hooks/use-toast";

export function LoginView() {
  const { navigate } = useAppStore();
  const { login, setPending, setAuthError, pending, authError } = useAuthStore();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{ identifier?: string; password?: string }>({});

  function validate(): boolean {
    const errors: typeof fieldErrors = {};
    if (!identifier.trim()) errors.identifier = "Email or username is required";
    else if (identifier.includes("@") && !/^\S+@\S+\.\S+$/.test(identifier))
      errors.identifier = "Enter a valid email address";
    if (!password) errors.password = "Password is required";
    else if (password.length < 6) errors.password = "Password must be at least 6 characters";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!validate()) return;
    setPending(true);
    try {
      const { user, session } = await authService.login({ identifier, password });
      login(user, session);
      toast({
        title: "Welcome back!",
        description: `Signed in as ${user.fullName} — demo session active.`,
      });
      navigate("dashboard");
    } catch (err) {
      setAuthError(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your BlockExchange.buzz demo account">
      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        {authError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#FF4757]/25 bg-[#FF4757]/10 px-3.5 py-3"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B7A]" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[#FF9AA4]">{authError}</p>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="login-identifier" className="text-sm text-slate-200">
            Email or username
          </Label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="login-identifier"
              autoComplete="username"
              placeholder="you@example.com"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) setFieldErrors((f) => ({ ...f, identifier: undefined }));
              }}
              aria-invalid={!!fieldErrors.identifier}
              aria-describedby={fieldErrors.identifier ? "login-identifier-error" : undefined}
              className="h-11 rounded-xl border-white/[0.08] bg-white/[0.03] pl-10 text-sm placeholder:text-muted-foreground/60"
            />
          </div>
          {fieldErrors.identifier && (
            <p id="login-identifier-error" className="text-xs text-[#FF6B7A]">
              {fieldErrors.identifier}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password" className="text-sm text-slate-200">
              Password
            </Label>
            <button
              type="button"
              className="text-xs font-medium text-[#A99CFF] transition-colors hover:text-[#C9C1FF]"
              onClick={() =>
                toast({
                  title: "Password reset",
                  description: "Demo environment — password recovery requires the production backend.",
                })
              }
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }));
              }}
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
              className="h-11 rounded-xl border-white/[0.08] bg-white/[0.03] pl-10 pr-11 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-slate-200"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p id="login-password-error" className="text-xs text-[#FF6B7A]">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
          <Checkbox
            checked={remember}
            onCheckedChange={(v) => setRemember(v === true)}
            aria-label="Remember me for 30 days"
          />
          Remember me for 30 days
        </label>

        <Button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-xl bg-brand-gradient text-sm font-semibold text-white glow-primary transition-transform hover:scale-[1.01] active:scale-[0.99]"
        >
          {pending ? (
            <>
              <span
                className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                aria-hidden="true"
              />
              Signing in…
            </>
          ) : (
            <>
              <LogIn className="mr-2 h-4 w-4" aria-hidden="true" />
              Sign in
            </>
          )}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          New to BlockExchange.buzz?{" "}
          <button
            type="button"
            onClick={() => navigate("register")}
            className="font-semibold text-[#A99CFF] transition-colors hover:text-[#C9C1FF]"
          >
            Create an account
          </button>
        </p>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#4D9FFF]/20 bg-[#4D9FFF]/5 px-3.5 py-3">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#74B9FF]" aria-hidden="true" />
          <p className="text-[11px] leading-relaxed text-slate-400">
            <span className="font-semibold text-[#74B9FF]">Demo mode:</span> any email and a
            password of 6+ characters will sign you in. No credentials are stored in the
            frontend.
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
