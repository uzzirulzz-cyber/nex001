"use client";

/**
 * SupportView — help center: searchable FAQ, quick links and contact card.
 * Demo content; no live support channel is connected.
 */

import { useState } from "react";
import {
  ChevronDown,
  Headset,
  LifeBuoy,
  Mail,
  MessageSquareText,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DemoBadge, SectionHeader } from "@/components/common/ui-bits";
import { SUPPORT_FAQS } from "@/lib/mock-data";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/app-store";
import { cn } from "@/lib/utils";

export function SupportView() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const { toast } = useToast();
  const { navigate } = useAppStore();

  const filtered = SUPPORT_FAQS.filter(
    (f) =>
      !query.trim() ||
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase()) ||
      f.tag.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Support</h2>
          <p className="text-xs text-muted-foreground">Help center — demo environment</p>
        </div>
        <DemoBadge compact />
      </div>

      {/* Contact cards */}
      <div className="animate-fade-up-stagger-1 grid gap-3 sm:grid-cols-2">
        <div className="glass-panel glass-card-hover rounded-3xl p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#4F46FF]/12 text-[#A5B4FC]">
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-3 text-sm font-semibold text-white">Live chat</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Typically replies in under 2 minutes. In demo mode this opens a
            placeholder — a support backend connects at launch.
          </p>
          <Button
            onClick={() =>
              toast({
                title: "Live chat (demo)",
                description: "Support channels connect with the production backend.",
              })
            }
            className="mt-4 h-9 w-full rounded-xl bg-brand-gradient text-xs font-bold text-white"
          >
            Start chat
          </Button>
        </div>

        <div className="glass-panel glass-card-hover rounded-3xl p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#06B6D4]/12 text-[#22D3EE]">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-3 text-sm font-semibold text-white">Email us</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            support@blockexchange.buzz — we reply within 24 hours on business days.
          </p>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Email composer",
                description: "Your mail client would open here (demo).",
              })
            }
            className="mt-4 h-9 w-full rounded-xl border-white/[0.1] bg-white/[0.03] text-xs font-bold hover:border-[#6366F1]/40"
          >
            Compose email
          </Button>
        </div>
      </div>

      {/* FAQ */}
      <section aria-label="Frequently asked questions" className="glass-panel animate-fade-up-stagger-2 rounded-3xl p-4 sm:p-5">
        <SectionHeader
          title="Frequently Asked Questions"
          subtitle={`${filtered.length} article${filtered.length === 1 ? "" : "s"}`}
          action={
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#22C55E]/12 text-[#4ADE80]">
              <Headset className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          }
        />

        <div className="relative mt-4">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            placeholder="Search help articles…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 rounded-xl border-white/[0.08] bg-white/[0.03] pl-10 text-sm"
            aria-label="Search help articles"
          />
        </div>

        <div className="mt-4 space-y-2">
          {filtered.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div
                key={faq.q}
                className={cn(
                  "rounded-2xl border transition-colors",
                  isOpen
                    ? "border-[#6366F1]/30 bg-[#4F46FF]/[0.06]"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"
                )}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="rounded-full bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {faq.tag}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-semibold text-slate-100">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300",
                      isOpen && "rotate-180 text-[#A5B4FC]"
                    )}
                    aria-hidden="true"
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-all duration-300",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-4 pb-4 text-xs leading-relaxed text-muted-foreground">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 px-6 py-8 text-center">
              <LifeBuoy className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-slate-200">No articles found</p>
              <p className="mt-1 text-xs text-muted-foreground">Try a different search term.</p>
            </div>
          )}
        </div>
      </section>

      <p className="pb-2 text-center text-[11px] text-muted-foreground">
        Need more help? Visit the{" "}
        <button
          onClick={() => navigate("security")}
          className="font-semibold text-[#A5B4FC] hover:text-[#C7D2FE]"
        >
          Security Center
        </button>{" "}
        or review the demo documentation.
      </p>
    </div>
  );
}
