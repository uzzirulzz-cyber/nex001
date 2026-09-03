"use client";

/**
 * DemoActionDialog — safe interaction for Deposit / Withdraw / Transfer.
 *
 * In DEMO MODE these flows only open informational dialogs and record a
 * simulated activity entry. No real transaction is executed and no funds
 * move. When a production backend is connected, this dialog is replaced by
 * the real (authorized) flow.
 */

import { useState } from "react";
import {
  ArrowLeftRight,
  ArrowDownToLine,
  ArrowUpFromLine,
  Info,
  ShieldCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DemoBadge } from "@/components/common/ui-bits";
import { useToast } from "@/hooks/use-toast";
import { walletService } from "@/services/api";
import { useWalletStore } from "@/stores/wallet-store";
import type { Transaction } from "@/types";

type DemoAction = "deposit" | "withdraw" | "transfer";

const ACTION_META: Record<
  DemoAction,
  { title: string; icon: typeof ArrowDownToLine; cta: string; helper: string }
> = {
  deposit: {
    title: "Deposit funds",
    icon: ArrowDownToLine,
    cta: "Simulate deposit",
    helper: "Deposits in demo mode record a sample transaction. No real funds are credited.",
  },
  withdraw: {
    title: "Withdraw funds",
    icon: ArrowUpFromLine,
    cta: "Simulate withdrawal",
    helper: "Withdrawals in demo mode create a pending sample record. Nothing leaves your account.",
  },
  transfer: {
    title: "Transfer between wallets",
    icon: ArrowLeftRight,
    cta: "Simulate transfer",
    helper: "Transfers in demo mode move nothing — they only append a sample record to your activity.",
  },
};

const ASSETS = ["USDT", "BTC", "ETH", "BNB", "SOL"];

export function DemoActionDialog({
  action,
  open,
  onOpenChange,
}: {
  action: DemoAction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const meta = action ? ACTION_META[action] : null;
  const [amount, setAmount] = useState("");
  const [asset, setAsset] = useState("USDT");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Transaction | null>(null);
  const { addTransaction } = useWalletStore();
  const { toast } = useToast();

  const numeric = parseFloat(amount);
  const valid = !isNaN(numeric) && numeric > 0;

  function reset() {
    setAmount("");
    setAsset("USDT");
    setSubmitting(false);
    setDone(null);
  }

  async function handleSubmit() {
    if (!action || !valid) return;
    setSubmitting(true);
    try {
      const tx =
        action === "deposit"
          ? await walletService.deposit(numeric, asset)
          : action === "withdraw"
            ? await walletService.withdraw(numeric, asset)
            : await walletService.transfer(numeric, asset);
      addTransaction(tx);
      setDone(tx);
      toast({
        title: "Demo action recorded",
        description: `${ACTION_META[action].title.replace(" funds", "")} simulated — ${numeric} ${asset} added to your demo activity.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  const Icon = meta?.icon ?? ArrowDownToLine;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) reset();
        onOpenChange(v);
      }}
    >
      <DialogContent className="glass-panel-strong max-w-sm rounded-2xl border-white/10 p-6 sm:max-w-md">
        {done ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#00D09C]/12">
              <ShieldCheck className="h-7 w-7 text-[#00E5B0]" aria-hidden="true" />
              <span className="absolute inset-0 rounded-full border border-[#00D09C]/30" />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-white">Demo {action} recorded</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Transaction <span className="font-mono text-xs text-[#74B9FF]">{done.id}</span> was
                added to your activity log with status{" "}
                <span className="font-medium capitalize text-slate-200">{done.status}</span>.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                This was a simulation — no real funds moved.
              </p>
            </div>
            <Button
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
              className="w-full bg-brand-gradient text-white glow-primary"
            >
              Done
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="flex items-center gap-2.5 text-lg">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient-soft text-[#A99CFF]">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  {meta?.title}
                </DialogTitle>
                <DemoBadge compact />
              </div>
              <DialogDescription className="pt-1 text-left text-xs leading-relaxed text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#4D9FFF]/10 px-2 py-1 text-[10px] font-semibold text-[#74B9FF]">
                  <Info className="h-3 w-3" aria-hidden="true" /> SIMULATION ONLY
                </span>
                {meta?.helper} Real transactions require a connected, authorized backend.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="demo-amount" className="text-xs text-slate-300">
                    Amount
                  </Label>
                  <Input
                    id="demo-amount"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) =>
                      setAmount(e.target.value.replace(/[^0-9.]/g, ""))
                    }
                    className="tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-300">Asset</Label>
                  <Select value={asset} onValueChange={setAsset}>
                    <SelectTrigger className="w-full" aria-label="Asset">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ASSETS.map((a) => (
                        <SelectItem key={a} value={a}>
                          {a}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                onClick={handleSubmit}
                disabled={!valid || submitting}
                className="w-full bg-brand-gradient text-white glow-primary"
              >
                {submitting ? "Simulating…" : meta?.cta}
              </Button>
              <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
                By continuing you acknowledge this is sample data for interface
                demonstration only.
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
