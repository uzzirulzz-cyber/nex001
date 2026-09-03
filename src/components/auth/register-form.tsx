"use client";

/**
 * RegisterForm — demo account creation with full client-side validation and
 * a live password strength indicator. Passwords are never persisted.
 */

import { useMemo, useState } from "react";
import {
  AtSign,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User as UserIcon,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthLayout } from "@/components/auth/auth-layout";
import { authService, ApiError } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";
import { useAppStore } from "@/stores/app-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface FieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirm?: string;
  terms?: string;
}

function strengthOf(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong", "Excellent"];
  const colors = ["#EF4444", "#F87171", "#F59E0B", "#FBBF24", "#22C55E", "#4ADE80"];
  return { score, label: labels[score], color: colors[score] };
}

export function RegisterView() {
  const { navigate, goBack } = useAppStore();
  const { login, setPending, setAuthError, pending, authError } = useAuthStore();
  const { toast } = useToast();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const strength = useMemo(() => strengthOf(form.password), [form.password]);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const e: FieldErrors = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    else if (form.fullName.trim().length < 2) e.fullName = "Name looks too short";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!/^[+\d][\d\s\-()]{6,}$/.test(form.phone.trim()))
      e.phone = "Enter a valid phone number";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 8) e.password = "Use at least 8 characters";
    if (!form.confirm) e.confirm = "Please confirm your password";
    else if (form.password !== form.confirm) e.confirm = "Passwords do not match";
    if (!terms) e.terms = "You must accept the Terms to continue";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setAuthError(null);
    if (!validate()) return;
    setPending(true);
    try {
      const { user, session } = await authService.register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      login(user, session);
      toast({
        title: "Account created",
        description: `Welcome aboard, ${user.fullName}! Your demo account is ready.`,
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

  const fields: {
    key: keyof typeof form;
    label: string;
    placeholder: string;
    icon: typeof UserIcon;
    type?: string;
    autoComplete?: string;
    inputMode?: "text" | "email" | "tel";
  }[] = [
    { key: "fullName", label: "Full name", placeholder: "Alex Morgan", icon: UserIcon, autoComplete: "name" },
    { key: "email", label: "Email address", placeholder: "you@example.com", icon: Mail, type: "email", autoComplete: "email", inputMode: "email" },
    { key: "phone", label: "Phone number", placeholder: "+1 (555) 000-0000", icon: Phone, autoComplete: "tel", inputMode: "tel" },
  ];

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join BlockExchange.buzz — your demo trading environment"
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        {authError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/25 bg-[#EF4444]/10 px-3.5 py-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[#FCA5A5]">{authError}</p>
          </div>
        )}

        {fields.map((f) => (
          <div key={f.key} className="space-y-2">
            <Label htmlFor={`reg-${f.key}`} className="text-sm text-slate-200">
              {f.label}
            </Label>
            <div className="relative">
              <f.icon
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id={`reg-${f.key}`}
                type={f.type ?? "text"}
                inputMode={f.inputMode}
                autoComplete={f.autoComplete}
                placeholder={f.placeholder}
                value={form[f.key]}
                onChange={(e) => set(f.key, e.target.value)}
                aria-invalid={!!errors[f.key]}
                aria-describedby={errors[f.key] ? `reg-${f.key}-error` : undefined}
                className="h-11 rounded-xl border-white/[0.08] bg-white/[0.03] pl-10 text-sm placeholder:text-muted-foreground/60"
              />
            </div>
            {errors[f.key] && (
              <p id={`reg-${f.key}-error`} className="text-xs text-[#F87171]">
                {errors[f.key]}
              </p>
            )}
          </div>
        ))}

        <div className="space-y-2">
          <Label htmlFor="reg-password" className="text-sm text-slate-200">
            Password
          </Label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby="reg-password-strength"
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
          {/* Password strength indicator */}
          {form.password && (
            <div id="reg-password-strength" className="space-y-1.5 pt-1" aria-live="polite">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="h-1 flex-1 rounded-full transition-colors duration-300"
                    style={{
                      background:
                        i < strength.score ? strength.color : "rgba(148,163,184,0.15)",
                      boxShadow: i < strength.score ? `0 0 8px ${strength.color}55` : "none",
                    }}
                  />
                ))}
              </div>
              <p className="text-[11px]" style={{ color: strength.color }}>
                Password strength: <span className="font-semibold">{strength.label}</span>
              </p>
            </div>
          )}
          {errors.password && <p className="text-xs text-[#F87171]">{errors.password}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="reg-confirm" className="text-sm text-slate-200">
            Confirm password
          </Label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="reg-confirm"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={form.confirm}
              onChange={(e) => set("confirm", e.target.value)}
              aria-invalid={!!errors.confirm}
              aria-describedby={errors.confirm ? "reg-confirm-error" : undefined}
              className="h-11 rounded-xl border-white/[0.08] bg-white/[0.03] pl-10 pr-11 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-slate-200"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.confirm && form.password === form.confirm && (
            <p className="flex items-center gap-1.5 text-xs text-[#4ADE80]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Passwords match
            </p>
          )}
          {errors.confirm && (
            <p id="reg-confirm-error" className="text-xs text-[#F87171]">
              {errors.confirm}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-300">
            <Checkbox
              checked={terms}
              onCheckedChange={(v) => {
                setTerms(v === true);
                if (errors.terms) setErrors((e) => ({ ...e, terms: undefined }));
              }}
              aria-invalid={!!errors.terms}
              className="mt-0.5"
            />
            <span className="leading-relaxed">
              I agree to the{" "}
              <button
                type="button"
                className="font-semibold text-[#A5B4FC] hover:text-[#C7D2FE]"
                onClick={(e) => {
                  e.preventDefault();
                  toast({
                    title: "Terms of Service",
                    description: "Demo environment — legal documents ship with the production release.",
                  });
                }}
              >
                Terms of Service
              </button>{" "}
              and{" "}
              <button
                type="button"
                className="font-semibold text-[#A5B4FC] hover:text-[#C7D2FE]"
                onClick={(e) => {
                  e.preventDefault();
                  toast({
                    title: "Privacy Policy",
                    description: "Demo environment — legal documents ship with the production release.",
                  });
                }}
              >
                Privacy Policy
              </button>
            </span>
          </label>
          {errors.terms && <p className="text-xs text-[#F87171]">{errors.terms}</p>}
        </div>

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
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </Button>

        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-slate-200"
          >
            <AtSign className="h-3.5 w-3.5" aria-hidden="true" /> Back to sign in
          </button>
          <button
            type="button"
            onClick={() => navigate("login")}
            className="font-semibold text-[#A5B4FC] transition-colors hover:text-[#C7D2FE]"
          >
            Sign in instead
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
