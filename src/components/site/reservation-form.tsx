"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { CalendarDays, Check, Clock3, Loader2, Minus, Plus, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Calendar } from "@/components/ui/calendar";
import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { OCCASIONS, type DayAvailability, type TimeSlot } from "@/lib/types";
import { addDaysToDateString, timeToMinutes } from "@/lib/reservations/availability";
import { reservationRequestSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

type FormValues = {
  guestName: string;
  phone: string;
  email: string;
  partySize: number;
  reservationDate: string;
  reservationTime: string;
  occasion: string;
  specialRequests: string;
};

type AvailabilityResponse = DayAvailability & {
  rules?: { specialNotice?: string };
  error?: string;
};

const SLOT_GROUPS = [
  { label: "Morning", from: 0, to: 719 },
  { label: "Afternoon", from: 720, to: 1019 },
  { label: "Evening", from: 1020, to: 1439 },
];

function toDate(value: string): Date {
  return parseISO(`${value}T12:00:00`);
}

export function ReservationForm({
  maxPartySize,
  initialDate,
  today,
  lastDate,
  closedWeekdays,
  blockedDates,
  specialNotice,
}: {
  maxPartySize: number;
  initialDate: string;
  today: string;
  lastDate: string;
  closedWeekdays: number[];
  blockedDates: string[];
  specialNotice: string;
}) {
  const router = useRouter();
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [alternatives, setAlternatives] = useState<string[]>([]);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      guestName: "",
      phone: "",
      email: "",
      partySize: 2,
      reservationDate: initialDate,
      reservationTime: "",
      occasion: "casual",
      specialRequests: "",
    },
  });

  const date = watch("reservationDate");
  const partySize = watch("partySize");
  const selectedTime = watch("reservationTime");

  const loadAvailability = useCallback(
    async (nextDate: string, nextParty: number, signal?: AbortSignal) => {
      setLoadingSlots(true);
      setSlotsError(null);
      try {
        const response = await fetch(
          `/api/availability?date=${encodeURIComponent(nextDate)}&partySize=${nextParty}`,
          { signal, cache: "no-store" },
        );
        const payload = (await response.json()) as AvailabilityResponse;
        if (!response.ok) throw new Error(payload.error ?? "Could not load times.");
        setAvailability(payload);
        setValue("reservationTime", "", { shouldValidate: false });
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        setSlotsError(error instanceof Error ? error.message : "Could not load times.");
        setAvailability(null);
      } finally {
        if (!signal?.aborted) setLoadingSlots(false);
      }
    },
    [setValue],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadAvailability(date, partySize, controller.signal);
    return () => controller.abort();
  }, [date, partySize, loadAvailability]);

  useEffect(() => {
    if (!selectedTime || !availability?.slots) return;
    const slot = availability.slots.find((entry) => entry.time === selectedTime);
    if (!slot || slot.status === "full" || slot.status === "passed") {
      setValue("reservationTime", "");
    }
  }, [availability, selectedTime, setValue]);

  const quickDates = useMemo(() => {
    const tomorrow = addDaysToDateString(today, 1);
    let saturday = addDaysToDateString(today, 1);
    for (let index = 0; index < 7; index += 1) {
      const candidate = addDaysToDateString(today, index);
      if (new Date(`${candidate}T12:00:00`).getDay() === 6 && candidate >= today) {
        saturday = candidate;
        break;
      }
    }
    return [
      { label: "Today", value: today },
      { label: "Tomorrow", value: tomorrow },
      { label: "Saturday", value: saturday },
    ].filter(
      (entry, index, list) =>
        entry.value <= lastDate && list.findIndex((item) => item.value === entry.value) === index,
    );
  }, [today, lastDate]);

  const disabledMatchers = useMemo(
    () => [
      { before: toDate(today) },
      { after: toDate(lastDate) },
      ...(closedWeekdays.length > 0 ? [{ dayOfWeek: closedWeekdays }] : []),
      ...blockedDates.map((value) => toDate(value)),
    ],
    [today, lastDate, closedWeekdays, blockedDates],
  );

  const groupedSlots = useMemo(() => {
    if (!availability?.slots) return [];
    const groups = SLOT_GROUPS.map((group) => ({
      label: group.label,
      slots: availability.slots.filter((slot) => {
        if (slot.status === "passed") return false;
        const minutes = timeToMinutes(slot.time);
        return minutes >= group.from && minutes <= group.to;
      }),
    })).filter((group) => group.slots.length > 0);
    return groups;
  }, [availability]);

  const hasSelectableSlot = Boolean(
    availability?.slots.some((slot) => slot.status === "available" || slot.status === "limited"),
  );

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    setAlternatives([]);

    if (!values.reservationTime) {
      setError("reservationTime", { message: "Choose a seating time." });
      toast.error("Please choose a seating time.");
      return;
    }

    const payload = {
      guestName: values.guestName.trim(),
      phone: values.phone.trim(),
      email: values.email.trim() || undefined,
      partySize: Number(values.partySize),
      reservationDate: values.reservationDate,
      reservationTime: values.reservationTime,
      occasion:
        values.occasion === "casual"
          ? ("casual" as const)
          : values.occasion === "none"
            ? undefined
            : (values.occasion as (typeof OCCASIONS)[number]["value"]),
      specialRequests: values.specialRequests.trim() || undefined,
    };

    const parsed = reservationRequestSchema.safeParse(payload);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string") {
          setError(field as keyof FormValues, { message: issue.message });
        }
      }
      toast.error(parsed.error.issues[0]?.message ?? "Please check the details.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json()) as {
        reservation?: { reference: string };
        error?: string;
        alternativeTimes?: string[];
      };

      if (!response.ok || !result.reservation) {
        setSubmitError(result.error ?? "We couldn't save your request. Please try again.");
        setAlternatives(result.alternativeTimes ?? []);
        if (result.alternativeTimes?.length) {
          toast.error("That time isn't available — we've suggested a few nearby times.");
        } else {
          toast.error(result.error ?? "We couldn't save your request.");
        }
        return;
      }

      toast.success("Request received — we'll confirm on WhatsApp shortly.");
      router.push(`/reservations/${result.reservation.reference}?new=1`);
    } catch {
      setSubmitError(
        "We couldn't reach the reservation desk. Please check your connection and try again.",
      );
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-9" noValidate>
      <fieldset className="space-y-5" disabled={submitting}>
        <legend className="flex w-full items-baseline gap-3 border-b border-espresso/10 pb-3">
          <span className="font-serif text-[11px] tabular-nums text-terracotta">01</span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-espresso">
            Who&apos;s joining
          </span>
        </legend>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="guestName">Full name</Label>
            <Input
              id="guestName"
              placeholder="Ananya Rao"
              autoComplete="name"
              aria-invalid={Boolean(errors.guestName)}
              {...register("guestName", {
                required: "Please tell us your name.",
                minLength: { value: 2, message: "Please tell us your name." },
              })}
            />
            <FieldError>{errors.guestName?.message}</FieldError>
          </div>
          <div>
            <Label htmlFor="phone">Mobile number</Label>
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              placeholder="+91 98450 22117"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone", {
                required: "We need a number to confirm your table.",
                validate: (value) =>
                  /^(?:91)?[6-9]\d{9}$/.test(value.replace(/\D/g, "")) ||
                  "Enter a valid Indian mobile number.",
              })}
            />
            <FieldError>{errors.phone?.message}</FieldError>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="email">
              Email <span className="normal-case tracking-normal text-clay/60">(optional)</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email", {
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "That email address doesn't look right.",
                },
              })}
            />
            <FieldError>{errors.email?.message}</FieldError>
          </div>
          <div>
            <Label>Guests</Label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setValue("partySize", Math.max(1, partySize - 1))}
                className="flex size-11 shrink-0 items-center justify-center border border-espresso/15 bg-white/60 text-espresso transition-colors hover:border-espresso/40 disabled:opacity-40"
                aria-label="Fewer guests"
                disabled={partySize <= 1}
              >
                <Minus className="size-3.5" strokeWidth={1.5} />
              </button>
              <Select
                value={String(partySize)}
                onValueChange={(value) => setValue("partySize", Number(value))}
              >
                <SelectTrigger className="flex-1" aria-label="Number of guests">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: maxPartySize }, (_, index) => index + 1).map((count) => (
                    <SelectItem key={count} value={String(count)}>
                      {count} {count === 1 ? "guest" : "guests"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <button
                type="button"
                onClick={() => setValue("partySize", Math.min(maxPartySize, partySize + 1))}
                className="flex size-11 shrink-0 items-center justify-center border border-espresso/15 bg-white/60 text-espresso transition-colors hover:border-espresso/40 disabled:opacity-40"
                aria-label="More guests"
                disabled={partySize >= maxPartySize}
              >
                <Plus className="size-3.5" strokeWidth={1.5} />
              </button>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-[10px] text-clay/70">
              <Users className="size-3" strokeWidth={1.5} />
              For {maxPartySize + 1} or more, please message us on WhatsApp.
            </p>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5" disabled={submitting}>
        <legend className="flex w-full items-baseline gap-3 border-b border-espresso/10 pb-3">
          <span className="font-serif text-[11px] tabular-nums text-terracotta">02</span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-espresso">
            When you&apos;ll join us
          </span>
        </legend>

        <div>
          <Label>Date</Label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "flex h-11 flex-1 items-center justify-between border border-espresso/15 bg-white/60 px-3.5 text-left text-sm text-espresso transition-colors hover:border-espresso/35",
                    errors.reservationDate && "border-[#9c4132]",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <CalendarDays className="size-4 text-clay" strokeWidth={1.4} />
                    {format(toDate(date), "EEE, d MMMM yyyy")}
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.14em] text-clay">Change</span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-1">
                <Calendar
                  mode="single"
                  selected={toDate(date)}
                  onSelect={(next) => {
                    if (!next) return;
                    setValue("reservationDate", format(next, "yyyy-MM-dd"), {
                      shouldValidate: true,
                    });
                    setCalendarOpen(false);
                  }}
                  disabled={disabledMatchers}
                  startMonth={toDate(today)}
                  endMonth={toDate(lastDate)}
                />
              </PopoverContent>
            </Popover>
            <div className="flex gap-2">
              {quickDates.map((entry) => (
                <button
                  key={entry.label}
                  type="button"
                  onClick={() =>
                    setValue("reservationDate", entry.value, { shouldValidate: true })
                  }
                  className={cn(
                    "h-11 whitespace-nowrap border px-3 text-[9px] font-medium uppercase tracking-[0.12em] transition-colors",
                    date === entry.value
                      ? "border-espresso bg-espresso text-cream"
                      : "border-espresso/15 bg-white/40 text-espresso/70 hover:border-espresso/35",
                  )}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          </div>
          <FieldError>{errors.reservationDate?.message}</FieldError>
        </div>

        <div>
          <div className="mb-2 flex items-end justify-between gap-4">
            <Label className="mb-0">Seating time</Label>
            {availability?.isOpen && (
              <span className="flex items-center gap-1.5 pb-0.5 text-[9px] uppercase tracking-[0.12em] text-clay">
                <Clock3 className="size-3" strokeWidth={1.5} />
                {availability.slots.filter((slot) => slot.status === "available" || slot.status === "limited").length} seatings open
              </span>
            )}
          </div>

          {loadingSlots ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-busy="true">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-11 animate-pulse border border-espresso/10 bg-sand/60"
                />
              ))}
            </div>
          ) : slotsError ? (
            <div className="border border-[#9c4132]/25 bg-[#9c4132]/[0.04] p-4 text-[12px] leading-relaxed text-[#8c3b2e]">
              {slotsError}{" "}
              <button
                type="button"
                className="underline underline-offset-2"
                onClick={() => void loadAvailability(date, partySize)}
              >
                Try again
              </button>
            </div>
          ) : !availability?.isOpen ? (
            <div className="border border-espresso/10 bg-white/40 p-4 text-[12px] leading-relaxed text-clay">
              {availability?.closedReason ?? "We're not taking bookings for this date."}
              <div className="mt-3 flex flex-wrap gap-2">
                {quickDates.map((entry) => (
                  <button
                    key={entry.label}
                    type="button"
                    onClick={() => setValue("reservationDate", entry.value)}
                    className="border border-espresso/15 px-2.5 py-1.5 text-[9px] uppercase tracking-[0.12em] text-espresso/70 transition-colors hover:border-espresso/40"
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            </div>
          ) : !hasSelectableSlot ? (
            <div className="border border-espresso/10 bg-white/40 p-4 text-[12px] leading-relaxed text-clay">
              Every seating on this date is taken or has already passed. Try the next
              day — or call us and we&apos;ll see what we can do.
            </div>
          ) : (
            <div className="space-y-4">
              {groupedSlots.map((group) => (
                <div key={group.label}>
                  <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.16em] text-clay/60">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {group.slots.map((slot) => (
                      <SlotButton
                        key={slot.time}
                        slot={slot}
                        selected={selectedTime === slot.time}
                        onSelect={() =>
                          setValue("reservationTime", slot.time, { shouldValidate: true })
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <FieldError>{errors.reservationTime?.message}</FieldError>
          <p className="mt-3 text-[10px] leading-relaxed text-clay/70">{specialNotice}</p>
        </div>
      </fieldset>

      <fieldset className="space-y-5" disabled={submitting}>
        <legend className="flex w-full items-baseline gap-3 border-b border-espresso/10 pb-3">
          <span className="font-serif text-[11px] tabular-nums text-terracotta">03</span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-espresso">
            Anything we should know
          </span>
        </legend>

        <div>
          <Label>Occasion</Label>
          <Select
            value={watch("occasion")}
            onValueChange={(value) => setValue("occasion", value)}
          >
            <SelectTrigger aria-label="Occasion">
              <SelectValue placeholder="No particular occasion" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="casual">No particular occasion</SelectItem>
              {OCCASIONS.filter((occasion) => occasion.value !== "casual").map((occasion) => (
                <SelectItem key={occasion.value} value={occasion.value}>
                  {occasion.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="specialRequests">
            Special requests{" "}
            <span className="normal-case tracking-normal text-clay/60">(optional)</span>
          </Label>
          <Textarea
            id="specialRequests"
            placeholder="A quiet corner, a high chair, a birthday candle — tell us here."
            maxLength={500}
            aria-invalid={Boolean(errors.specialRequests)}
            {...register("specialRequests")}
          />
          <FieldError>{errors.specialRequests?.message}</FieldError>
        </div>
      </fieldset>

      {submitError && (
        <div
          role="alert"
          className="border border-[#9c4132]/30 bg-[#9c4132]/[0.05] p-4 text-[12.5px] leading-relaxed text-[#8c3b2e]"
        >
          <p>{submitError}</p>
          {alternatives.length > 0 && (
            <p className="mt-2 text-[11px] text-[#8c3b2e]/80">
              Nearby times with space:{" "}
              {alternatives.map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => {
                    setValue("reservationTime", time);
                    setSubmitError(null);
                    setAlternatives([]);
                  }}
                  className="mr-1 underline underline-offset-2"
                >
                  {time}
                </button>
              ))}
            </p>
          )}
        </div>
      )}

      <div className="border-t border-espresso/10 pt-6">
        <Button type="submit" size="lg" className="w-full" disabled={submitting || loadingSlots}>
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
              Sending request…
            </>
          ) : (
            <>
              Request this table
              <Check className="size-4" strokeWidth={1.5} />
            </>
          )}
        </Button>
        <p className="mt-3 text-center text-[10px] leading-relaxed text-clay/70">
          This is a request, not a confirmed booking. We&apos;ll reply on WhatsApp to
          confirm your table, usually within the hour.
        </p>
      </div>
    </form>
  );
}

function SlotButton({
  slot,
  selected,
  onSelect,
}: {
  slot: TimeSlot;
  selected: boolean;
  onSelect: () => void;
}) {
  const disabled = slot.status === "full" || slot.status === "passed";
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        "relative flex h-11 items-center justify-center gap-1.5 border text-[12px] transition-colors",
        selected
          ? "border-espresso bg-espresso text-cream"
          : disabled
            ? "cursor-not-allowed border-espresso/[0.07] bg-transparent text-espresso/25 line-through"
            : "border-espresso/15 bg-white/40 text-espresso/80 hover:border-espresso/40 hover:bg-white/70",
      )}
    >
      {slot.label}
      {slot.status === "limited" && !selected && (
        <span className="absolute right-1.5 top-1.5 size-1 rounded-full bg-terracotta" />
      )}
      {slot.status === "full" && <span className="sr-only">Fully booked</span>}
    </button>
  );
}
