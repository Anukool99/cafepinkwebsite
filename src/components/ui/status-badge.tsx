import { STATUS_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { ReservationStatus } from "@/lib/types";

const styles: Record<ReservationStatus, string> = {
  pending: "border-[#b98a5e]/40 bg-[#b98a5e]/10 text-[#8a5f36]",
  confirmed: "border-sage/40 bg-sage/12 text-[#5c6650]",
  seated: "border-terracotta/40 bg-terracotta/10 text-terracotta",
  completed: "border-espresso/15 bg-espresso/[0.05] text-espresso/60",
  cancelled: "border-espresso/10 bg-transparent text-espresso/40 line-through",
  no_show: "border-[#8c3b2e]/30 bg-[#8c3b2e]/08 text-[#8c3b2e]",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ReservationStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.14em]",
        styles[status],
        className,
      )}
    >
      <span
        className={cn(
          "size-1 rounded-full",
          status === "confirmed" && "bg-sage",
          status === "pending" && "bg-[#b98a5e]",
          status === "seated" && "bg-terracotta",
          status === "completed" && "bg-espresso/40",
          status === "cancelled" && "bg-espresso/25",
          status === "no_show" && "bg-[#8c3b2e]",
        )}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
