"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, UserCheck, X } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import type { ReservationStatus } from "@/lib/types";

export function QuickActions({
  reservationId,
  status,
  reference,
  compact = false,
}: {
  reservationId: string;
  status: ReservationStatus;
  reference: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  const update = async (next: ReservationStatus) => {
    setBusy(next);
    try {
      const response = await fetch(`/api/admin/reservations/${reservationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not update reservation.");
      toast.success(
        next === "confirmed"
          ? `${reference} confirmed — WhatsApp sent.`
          : next === "cancelled"
            ? `${reference} cancelled.`
            : `${reference} marked ${next.replace("_", " ")}.`,
      );
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update reservation.");
    } finally {
      setBusy(null);
    }
  };

  const actions: {
    label: string;
    next: ReservationStatus;
    icon: typeof Check;
    className: string;
  }[] = [];

  if (status === "pending") {
    actions.push(
      {
        label: "Confirm",
        next: "confirmed",
        icon: Check,
        className: "border-sage/40 text-[#5c6650] hover:bg-sage hover:text-cream",
      },
      {
        label: "Decline",
        next: "cancelled",
        icon: X,
        className: "border-espresso/12 text-clay hover:border-[#9c4132]/40 hover:text-[#8c3b2e]",
      },
    );
  } else if (status === "confirmed") {
    actions.push(
      {
        label: "Seat",
        next: "seated",
        icon: UserCheck,
        className: "border-sage/40 text-[#5c6650] hover:bg-sage hover:text-cream",
      },
      {
        label: "Cancel",
        next: "cancelled",
        icon: X,
        className: "border-espresso/12 text-clay hover:border-[#9c4132]/40 hover:text-[#8c3b2e]",
      },
    );
  } else if (status === "seated") {
    actions.push({
      label: "Complete",
      next: "completed",
      icon: Check,
      className: "border-espresso/15 text-espresso/65 hover:bg-espresso hover:text-cream",
    });
  }

  if (actions.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      {actions.map((action) => (
        <button
          key={action.next}
          type="button"
          disabled={busy !== null}
          onClick={() => void update(action.next)}
          aria-label={`${action.label} ${reference}`}
          className={cn(
            "inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[9px] font-medium uppercase tracking-[0.12em] transition-colors disabled:opacity-50",
            action.className,
            compact && "size-8 justify-center p-0",
          )}
        >
          {busy === action.next ? (
            <Loader2 className="size-3 animate-spin" />
          ) : (
            <action.icon className="size-3" strokeWidth={1.8} />
          )}
          {!compact && action.label}
        </button>
      ))}
    </div>
  );
}
