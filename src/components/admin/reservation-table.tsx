"use client";

import { useMemo, useState } from "react";
import { addDays, format, parseISO } from "date-fns";
import {
  Check,
  ChevronRight,
  Download,
  Loader2,
  Mail,
  Phone,
  Search,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  OCCASIONS,
  RESERVATION_STATUSES,
  STATUS_LABELS,
  type Reservation,
  type ReservationStatus,
} from "@/lib/types";
import { formatDateLabel, formatTimeLabel } from "@/lib/reservations/availability";
import { cn } from "@/lib/utils";

type Range = "upcoming" | "today" | "tomorrow" | "week" | "past" | "all";

const RANGE_LABELS: Record<Range, string> = {
  upcoming: "Upcoming",
  today: "Today",
  tomorrow: "Tomorrow",
  week: "Next 7 days",
  past: "Past",
  all: "All dates",
};

export function ReservationTable({
  reservations: initial,
  today,
}: {
  reservations: Reservation[];
  today: string;
}) {
  const [reservations, setReservations] = useState(initial);
  const [statusFilter, setStatusFilter] = useState<"all" | ReservationStatus>("all");
  const [range, setRange] = useState<Range>("upcoming");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [detailStatus, setDetailStatus] = useState<ReservationStatus>("pending");
  const [detailNotes, setDetailNotes] = useState("");
  const [busyRow, setBusyRow] = useState<string | null>(null);

  const active = reservations.find((reservation) => reservation.id === activeId) ?? null;
  const weekEnd = format(addDays(parseISO(`${today}T12:00:00`), 7), "yyyy-MM-dd");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return reservations
      .filter((reservation) => {
        if (statusFilter !== "all" && reservation.status !== statusFilter) return false;
        if (range === "today" && reservation.reservationDate !== today) return false;
        if (
          range === "tomorrow" &&
          reservation.reservationDate !== format(addDays(parseISO(`${today}T12:00:00`), 1), "yyyy-MM-dd")
        ) {
          return false;
        }
        if (range === "upcoming" && reservation.reservationDate < today) return false;
        if (
          range === "week" &&
          (reservation.reservationDate < today || reservation.reservationDate > weekEnd)
        ) {
          return false;
        }
        if (range === "past" && reservation.reservationDate >= today) return false;
        if (!needle) return true;
        return [reservation.guestName, reservation.phone, reservation.reference, reservation.email ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => {
        const order = `${a.reservationDate} ${a.reservationTime}`.localeCompare(
          `${b.reservationDate} ${b.reservationTime}`,
        );
        return range === "past" ? -order : order;
      });
  }, [reservations, statusFilter, range, query, today, weekEnd]);

  const counts = useMemo(() => {
    const bucket: Record<string, number> = { all: reservations.length };
    for (const reservation of reservations) {
      bucket[reservation.status] = (bucket[reservation.status] ?? 0) + 1;
    }
    return bucket;
  }, [reservations]);

  const openDetail = (reservation: Reservation) => {
    setActiveId(reservation.id);
    setDetailStatus(reservation.status);
    setDetailNotes(reservation.adminNotes ?? "");
  };

  const updateStatus = async (
    reservation: Reservation,
    nextStatus: ReservationStatus,
    adminNotes?: string,
  ) => {
    setBusyRow(reservation.id);
    try {
      const response = await fetch(`/api/admin/reservations/${reservation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, adminNotes }),
      });
      const result = (await response.json()) as { reservation?: Reservation; error?: string };
      if (!response.ok || !result.reservation) {
        throw new Error(result.error ?? "Could not update the reservation.");
      }
      setReservations((current) =>
        current.map((row) =>
          row.id === reservation.id ? (result.reservation as Reservation) : row,
        ),
      );
      setDetailStatus(result.reservation.status);
      setDetailNotes(result.reservation.adminNotes ?? "");
      toast.success(
        `${reservation.reference} — ${STATUS_LABELS[result.reservation.status].toLowerCase()}.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the reservation.");
    } finally {
      setBusyRow(null);
    }
  };

  const saveDetail = async () => {
    if (!active) return;
    setSaving(true);
    await updateStatus(active, detailStatus, detailNotes);
    setSaving(false);
    setActiveId(null);
  };

  const exportCsv = () => {
    const header = [
      "Reference",
      "Guest",
      "Phone",
      "Email",
      "Date",
      "Time",
      "Party",
      "Occasion",
      "Status",
      "Requests",
      "Notes",
      "Created",
    ];
    const rows = filtered.map((reservation) => [
      reservation.reference,
      reservation.guestName,
      reservation.phone,
      reservation.email ?? "",
      reservation.reservationDate,
      reservation.reservationTime,
      String(reservation.partySize),
      reservation.occasion ?? "",
      reservation.status,
      reservation.specialRequests ?? "",
      reservation.adminNotes ?? "",
      reservation.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cafe-pink-reservations-${today}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`${filtered.length} reservations exported.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 border border-espresso/10 bg-[#f8f5ef] p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-clay" strokeWidth={1.5} />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, phone, reference…"
            className="h-10 border-espresso/10 bg-white/50 pl-9 text-[12px]"
            aria-label="Search reservations"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={range} onValueChange={(value) => setRange(value as Range)}>
            <SelectTrigger className="h-10 w-[130px] border-espresso/10 bg-white/50 text-[11px]" aria-label="Date range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(RANGE_LABELS) as Range[]).map((value) => (
                <SelectItem key={value} value={value}>
                  {RANGE_LABELS[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-10 items-center gap-2 border border-espresso/10 bg-white/50 px-3 text-[9px] font-medium uppercase tracking-[0.12em] text-espresso/70 transition-colors hover:border-espresso/30"
          >
            <Download className="size-3.5" strokeWidth={1.5} />
            Export
          </button>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <FilterChip
          active={statusFilter === "all"}
          onClick={() => setStatusFilter("all")}
          label="All"
          count={counts.all}
        />
        {RESERVATION_STATUSES.map((status) => (
          <FilterChip
            key={status}
            active={statusFilter === status}
            onClick={() => setStatusFilter(status)}
            label={STATUS_LABELS[status]}
            count={counts[status] ?? 0}
          />
        ))}
      </div>

      <div className="overflow-hidden border border-espresso/10 bg-[#f8f5ef]">
        <div className="hidden grid-cols-[130px_1.6fr_90px_150px_130px_100px] gap-4 border-b border-espresso/10 bg-parchment/50 px-4 py-2.5 text-[8px] font-medium uppercase tracking-[0.18em] text-clay md:grid">
          <span>Date &amp; time</span>
          <span>Guest</span>
          <span>Party</span>
          <span>Status</span>
          <span>Actions</span>
          <span className="text-right">Reference</span>
        </div>

        {filtered.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="font-serif text-2xl font-light italic text-espresso/45">
              Nothing here.
            </p>
            <p className="mt-2 text-[11.5px] text-clay">
              No reservations match those filters.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-espresso/[0.07]">
            {filtered.map((reservation) => (
              <li
                key={reservation.id}
                className="group grid gap-3 px-4 py-4 transition-colors hover:bg-white/40 md:grid-cols-[130px_1.6fr_90px_150px_130px_100px] md:items-center md:gap-4"
              >
                <div>
                  <p className="text-[12px] text-espresso">
                    {formatDateLabel(reservation.reservationDate, "EEE, d MMM")}
                  </p>
                  <p className="mt-0.5 font-serif text-[12.5px] tabular-nums text-clay">
                    {formatTimeLabel(reservation.reservationTime)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] text-espresso">{reservation.guestName}</p>
                  <p className="mt-0.5 truncate text-[10px] text-clay">
                    {reservation.phone}
                    {reservation.occasion && reservation.occasion !== "casual"
                      ? ` · ${OCCASIONS.find((entry) => entry.value === reservation.occasion)?.label}`
                      : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-[11.5px] text-espresso/70">
                  <Users className="size-3" strokeWidth={1.5} />
                  {reservation.partySize}
                </div>
                <div>
                  <StatusBadge status={reservation.status} />
                </div>
                <div className="flex items-center gap-1.5">
                  {reservation.status === "pending" && (
                    <>
                      <RowAction
                        label="Confirm"
                        icon={Check}
                        tone="sage"
                        loading={busyRow === reservation.id}
                        onClick={() => void updateStatus(reservation, "confirmed")}
                      />
                      <RowAction
                        label="Decline"
                        icon={X}
                        tone="muted"
                        loading={busyRow === reservation.id}
                        onClick={() => void updateStatus(reservation, "cancelled")}
                      />
                    </>
                  )}
                  {reservation.status === "confirmed" && (
                    <>
                      <RowAction
                        label="Seat"
                        icon={Check}
                        tone="sage"
                        loading={busyRow === reservation.id}
                        onClick={() => void updateStatus(reservation, "seated")}
                      />
                      <RowAction
                        label="Cancel"
                        icon={X}
                        tone="muted"
                        loading={busyRow === reservation.id}
                        onClick={() => void updateStatus(reservation, "cancelled")}
                      />
                    </>
                  )}
                  {reservation.status === "seated" && (
                    <RowAction
                      label="Complete"
                      icon={Check}
                      tone="outline"
                      loading={busyRow === reservation.id}
                      onClick={() => void updateStatus(reservation, "completed")}
                    />
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 md:justify-end">
                  <span className="font-serif text-[10px] tabular-nums text-clay/50">
                    {reservation.reference.split("-").at(-1)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openDetail(reservation)}
                    className="flex size-7 items-center justify-center text-clay/50 transition-colors hover:bg-espresso hover:text-cream"
                    aria-label={`View ${reservation.reference}`}
                  >
                    <ChevronRight className="size-4" strokeWidth={1.5} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between border-t border-espresso/10 px-4 py-2.5 text-[9px] uppercase tracking-[0.14em] text-clay/60">
          <span>
            {filtered.length} of {reservations.length} reservations
          </span>
          <span>Times shown in IST</span>
        </div>
      </div>

      <Dialog open={Boolean(active)} onOpenChange={(open) => !open && setActiveId(null)}>
        <DialogContent className="max-w-2xl">
          {active && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={active.status} />
                  <span className="text-[9px] uppercase tracking-[0.16em] text-clay">
                    {active.reference}
                  </span>
                </div>
                <DialogTitle className="mt-2">{active.guestName}</DialogTitle>
                <DialogDescription>
                  {formatDateLabel(active.reservationDate, "EEEE, d MMMM yyyy")} at{" "}
                  {formatTimeLabel(active.reservationTime)} · {active.partySize} guests
                  {active.occasion && active.occasion !== "casual"
                    ? ` · ${OCCASIONS.find((entry) => entry.value === active.occasion)?.label}`
                    : ""}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-3 border-y border-espresso/10 py-4 sm:grid-cols-2">
                <a
                  href={`tel:${active.phone}`}
                  className="flex items-center gap-2 text-[12px] text-espresso/75 transition-colors hover:text-terracotta"
                >
                  <Phone className="size-3.5 text-clay" strokeWidth={1.5} />
                  {active.phone}
                </a>
                {active.email ? (
                  <a
                    href={`mailto:${active.email}`}
                    className="flex items-center gap-2 truncate text-[12px] text-espresso/75 transition-colors hover:text-terracotta"
                  >
                    <Mail className="size-3.5 shrink-0 text-clay" strokeWidth={1.5} />
                    <span className="truncate">{active.email}</span>
                  </a>
                ) : (
                  <span className="flex items-center gap-2 text-[12px] text-clay/60">
                    <Mail className="size-3.5" strokeWidth={1.5} />
                    No email provided
                  </span>
                )}
              </div>

              {active.specialRequests ? (
                <div>
                  <p className="text-[9px] uppercase tracking-[0.16em] text-clay">
                    Guest requests
                  </p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-espresso/80">
                    {active.specialRequests}
                  </p>
                </div>
              ) : (
                <p className="text-[11.5px] text-clay/60">No special requests.</p>
              )}

              <div className="grid gap-4 border-t border-espresso/10 pt-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="detail-status">Reservation status</Label>
                  <Select
                    value={detailStatus}
                    onValueChange={(value) => setDetailStatus(value as ReservationStatus)}
                  >
                    <SelectTrigger id="detail-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RESERVATION_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="mt-2 text-[10px] leading-relaxed text-clay/60">
                    Confirming or cancelling sends the guest a WhatsApp message.
                  </p>
                </div>
                <div>
                  <Label htmlFor="detail-notes">Internal notes</Label>
                  <Textarea
                    id="detail-notes"
                    value={detailNotes}
                    onChange={(event) => setDetailNotes(event.target.value)}
                    placeholder="Window table, birthday cake in the fridge…"
                    className="min-h-[92px]"
                    maxLength={1000}
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-espresso/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[9px] uppercase tracking-[0.14em] text-clay/50">
                  Booked {format(parseISO(active.createdAt), "d MMM, h:mm a")}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveId(null)}
                    className="h-10 border border-espresso/15 px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-espresso/70 transition-colors hover:border-espresso/40"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void saveDetail()}
                    className="inline-flex h-10 items-center gap-2 bg-espresso px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-espresso-soft disabled:opacity-60"
                  >
                    {saving && <Loader2 className="size-3.5 animate-spin" />}
                    Save changes
                  </button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 border px-3 py-2 text-[9px] font-medium uppercase tracking-[0.12em] transition-colors",
        active
          ? "border-espresso bg-espresso text-cream"
          : "border-espresso/12 bg-white/40 text-espresso/60 hover:border-espresso/30",
      )}
    >
      {label}
      {typeof count === "number" && (
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[8px] tabular-nums",
            active ? "bg-cream/15 text-cream/80" : "bg-espresso/[0.06] text-clay",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function RowAction({
  label,
  icon: Icon,
  tone,
  loading,
  onClick,
}: {
  label: string;
  icon: typeof Check;
  tone: "sage" | "muted" | "outline";
  loading?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      title={label}
      aria-label={label}
      className={cn(
        "flex size-7 items-center justify-center border transition-colors disabled:opacity-50",
        tone === "sage" && "border-sage/40 text-[#5c6650] hover:bg-sage hover:text-cream",
        tone === "muted" && "border-espresso/12 text-clay hover:border-[#9c4132]/40 hover:text-[#8c3b2e]",
        tone === "outline" && "border-espresso/15 text-espresso/60 hover:bg-espresso hover:text-cream",
      )}
    >
      {loading ? <Loader2 className="size-3 animate-spin" /> : <Icon className="size-3.5" strokeWidth={1.8} />}
    </button>
  );
}
