import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

import type {
  CafeSettings,
  DayAvailability,
  Reservation,
  TimeSlot,
} from "@/lib/types";

export const CAFE_TIME_ZONE = process.env.CAFE_TIME_ZONE || "Asia/Kolkata";
export const OCCUPYING_STATUSES: Reservation["status"][] = [
  "pending",
  "confirmed",
  "seated",
];

export function cafeNow(): { date: string; time: string; minutes: number } {
  const date = formatInTimeZone(new Date(), CAFE_TIME_ZONE, "yyyy-MM-dd");
  const time = formatInTimeZone(new Date(), CAFE_TIME_ZONE, "HH:mm");
  return { date, time, minutes: timeToMinutes(time) };
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const rest = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function formatTimeLabel(time: string): string {
  const minutes = timeToMinutes(time);
  let hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const suffix = hours >= 12 ? "pm" : "am";
  hours = hours % 12 === 0 ? 12 : hours % 12;
  return rest === 0
    ? `${hours} ${suffix}`
    : `${hours}:${String(rest).padStart(2, "0")} ${suffix}`;
}

export function formatDateLabel(date: string, pattern = "EEE, d MMM"): string {
  return formatInTimeZone(`${date}T12:00:00`, CAFE_TIME_ZONE, pattern);
}

export function dayOfWeek(date: string): number {
  return new Date(`${date}T12:00:00`).getDay();
}

export function addDaysToDateString(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00`);
  value.setDate(value.getDate() + days);
  return formatInTimeZone(value, "UTC", "yyyy-MM-dd");
}

export function getDayHours(settings: CafeSettings, date: string) {
  return settings.hours.find((hours) => hours.day === dayOfWeek(date)) ?? null;
}

export function slotTimesForDay(settings: CafeSettings, date: string): string[] {
  const hours = getDayHours(settings, date);
  if (!hours || hours.closed) return [];

  const rules = settings.reservation;
  const open = timeToMinutes(hours.open);
  const close = timeToMinutes(hours.close);
  const lastSeating = close - rules.lastSeatingBeforeCloseMinutes;
  const interval = Math.max(15, rules.slotIntervalMinutes);
  const slots: string[] = [];

  for (let minutes = open; minutes <= lastSeating; minutes += interval) {
    slots.push(minutesToTime(minutes));
  }
  return slots;
}

export function isDateInBookingWindow(date: string, settings: CafeSettings): boolean {
  const today = cafeNow().date;
  if (date < today) return false;
  const lastBookable = addDaysToDateString(today, settings.reservation.advanceBookingDays);
  return date <= lastBookable;
}

export function closedReasonForDate(
  date: string,
  settings: CafeSettings,
): string | null {
  const today = cafeNow().date;
  if (date < today) return "This date has already passed.";
  if (!isDateInBookingWindow(date, settings)) {
    return `Bookings open ${settings.reservation.advanceBookingDays} days ahead. Please choose an earlier date.`;
  }
  if (settings.reservation.blockedDates.includes(date)) {
    return "We're closed on this date. Please choose another day.";
  }
  const hours = getDayHours(settings, date);
  if (!hours || hours.closed) {
    return "We're closed on this day. Please choose another day.";
  }
  return null;
}

export function isSlotInPast(date: string, time: string, settings: CafeSettings): boolean {
  const requested = fromZonedTime(`${date} ${time}:00`, CAFE_TIME_ZONE).getTime();
  return requested < Date.now() + settings.reservation.minLeadTimeMinutes * 60_000;
}

export type ReservationLike = Pick<
  Reservation,
  "reservationDate" | "reservationTime" | "partySize" | "status"
>;

export function getDayAvailability(params: {
  date: string;
  partySize: number;
  settings: CafeSettings;
  reservations: ReservationLike[];
}): DayAvailability {
  const { date, settings, reservations } = params;
  const partySize = Math.max(1, Math.min(params.partySize || 2, settings.reservation.maxPartySize));
  const closedReason = closedReasonForDate(date, settings);

  if (closedReason) {
    return { date, isOpen: false, closedReason, slots: [] };
  }

  const times = slotTimesForDay(settings, date);
  const relevant = reservations.filter(
    (reservation) =>
      reservation.reservationDate === date && OCCUPYING_STATUSES.includes(reservation.status),
  );

  const slots: TimeSlot[] = times.map((time) => {
    const atTime = relevant.filter((reservation) => reservation.reservationTime === time);
    const covers = atTime.reduce((sum, reservation) => sum + reservation.partySize, 0);
    const tables = atTime.length;
    const remainingSeats = Math.max(0, settings.reservation.maxCoversPerSlot - covers);
    const remainingTables = Math.max(0, settings.reservation.maxBookingsPerSlot - tables);
    const passed = isSlotInPast(date, time, settings);

    let status: TimeSlot["status"] = "available";
    if (passed) status = "passed";
    else if (remainingSeats < partySize || remainingTables < 1) status = "full";
    else if (remainingSeats - partySize <= 2 || remainingTables === 1) status = "limited";

    return {
      time,
      label: formatTimeLabel(time),
      status,
      remainingSeats,
      remainingTables,
    };
  });

  return { date, isOpen: true, closedReason: null, slots };
}

export type BookingCheck =
  | { ok: true }
  | { ok: false; code: string; message: string; alternativeTimes?: string[] };

export function checkBooking(params: {
  date: string;
  time: string;
  partySize: number;
  settings: CafeSettings;
  reservations: ReservationLike[];
}): BookingCheck {
  const { date, time, partySize, settings, reservations } = params;
  const rules = settings.reservation;

  if (partySize > rules.maxPartySize) {
    return {
      ok: false,
      code: "party_too_large",
      message: `We take online bookings for up to ${rules.maxPartySize} guests. For a larger group, please message us on WhatsApp.`,
    };
  }

  const availability = getDayAvailability({ date, partySize, settings, reservations });
  if (!availability.isOpen) {
    return {
      ok: false,
      code: "closed",
      message: availability.closedReason ?? "We're closed on that date.",
    };
  }

  const slot = availability.slots.find((entry) => entry.time === time);
  if (!slot) {
    return {
      ok: false,
      code: "invalid_time",
      message: "That seating time isn't available. Please choose one of the times shown.",
    };
  }

  const suggestions = availability.slots
    .filter(
      (entry) =>
        entry.status !== "full" &&
        entry.status !== "passed" &&
        Math.abs(timeToMinutes(entry.time) - timeToMinutes(time)) <= 90,
    )
    .slice(0, 3)
    .map((entry) => entry.time);

  if (slot.status === "passed") {
    return {
      ok: false,
      code: "lead_time",
      message: `It's a little too close to that seating. Please pick a time at least ${rules.minLeadTimeMinutes} minutes from now, or call us and we'll try to fit you in.`,
      alternativeTimes: suggestions,
    };
  }

  if (slot.status === "full") {
    return {
      ok: false,
      code: "fully_booked",
      message: "That seating is fully booked. We'd love to host you at another time.",
      alternativeTimes: suggestions,
    };
  }

  return { ok: true };
}

export function getOpenStatus(settings: CafeSettings): {
  open: boolean;
  label: string;
} {
  const now = cafeNow();
  const hours = getDayHours(settings, now.date);
  if (!hours || hours.closed) {
    return { open: false, label: "Closed today" };
  }
  const openMinutes = timeToMinutes(hours.open);
  const closeMinutes = timeToMinutes(hours.close);

  if (now.minutes < openMinutes) {
    return { open: false, label: `Opens at ${formatTimeLabel(hours.open)}` };
  }
  if (now.minutes >= closeMinutes) {
    return { open: false, label: `Closed · opens tomorrow` };
  }
  if (closeMinutes - now.minutes <= 60) {
    return { open: true, label: `Closing soon · ${formatTimeLabel(hours.close)}` };
  }
  return { open: true, label: `Open until ${formatTimeLabel(hours.close)}` };
}
