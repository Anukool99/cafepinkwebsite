import "server-only";

import { getStore } from "@/lib/data";
import { cafeNow, checkBooking, getDayAvailability, type BookingCheck } from "@/lib/reservations/availability";
import type { Reservation } from "@/lib/types";
import type { ReservationRequest } from "@/lib/validation";

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class BookingError extends Error {
  code: string;
  alternativeTimes?: string[];

  constructor(check: Extract<BookingCheck, { ok: false }>) {
    super(check.message);
    this.name = "BookingError";
    this.code = check.code;
    this.alternativeTimes = check.alternativeTimes;
  }
}

function randomReference(): string {
  const stamp = cafeNow().date.replaceAll("-", "").slice(2);
  let suffix = "";
  for (let index = 0; index < 4; index += 1) {
    suffix += REFERENCE_ALPHABET[Math.floor(Math.random() * REFERENCE_ALPHABET.length)];
  }
  return `CP-${stamp}-${suffix}`;
}

async function uniqueReference(): Promise<string> {
  const store = getStore();
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = randomReference();
    const existing = await store.findReservationByReference(candidate);
    if (!existing) return candidate;
  }
  return `CP-${Date.now().toString(36).toUpperCase()}`;
}

export type CreatedReservation = {
  reservation: Reservation;
  isDuplicate?: boolean;
};

export async function createReservationRequest(
  input: ReservationRequest,
): Promise<CreatedReservation> {
  const store = getStore();
  const settings = await store.getSettings();
  const sameDay = await store.listReservations({
    fromDate: input.reservationDate,
    toDate: input.reservationDate,
  });

  // Idempotency: a rapid double-submit should return the first booking rather
  // than consuming two tables.
  const duplicate = sameDay.find(
    (reservation) =>
      reservation.phone === input.phone &&
      reservation.reservationTime === input.reservationTime &&
      reservation.guestName.toLowerCase() === input.guestName.toLowerCase() &&
      Math.abs(
        new Date(reservation.createdAt).getTime() - Date.now(),
      ) < 2 * 60 * 1000,
  );
  if (duplicate) {
    return { reservation: duplicate, isDuplicate: true };
  }

  const check = checkBooking({
    date: input.reservationDate,
    time: input.reservationTime,
    partySize: input.partySize,
    settings,
    reservations: sameDay,
  });

  if (!check.ok) throw new BookingError(check);

  let reservation: Reservation;
  try {
    reservation = await store.createReservation(
      {
        reference: await uniqueReference(),
        guestName: input.guestName,
        phone: input.phone,
        email: input.email ?? null,
        partySize: input.partySize,
        reservationDate: input.reservationDate,
        reservationTime: input.reservationTime,
        occasion: input.occasion ?? "casual",
        specialRequests: input.specialRequests ?? null,
        status: "pending",
        source: "website",
        adminNotes: null,
      },
      (existing) => {
        const occupying = existing.filter(
          (row) =>
            row.reservationDate === input.reservationDate &&
            row.reservationTime === input.reservationTime &&
            ["pending", "confirmed", "seated"].includes(row.status),
        );
        const covers = occupying.reduce((sum, row) => sum + row.partySize, 0);
        return (
          covers + input.partySize <= settings.reservation.maxCoversPerSlot &&
          occupying.length + 1 <= settings.reservation.maxBookingsPerSlot
        );
      },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "CAPACITY_EXCEEDED") {
      const latest = await store.listReservations({
        fromDate: input.reservationDate,
        toDate: input.reservationDate,
      });
      const availability = getDayAvailability({
        date: input.reservationDate,
        partySize: input.partySize,
        settings,
        reservations: latest,
      });
      throw new BookingError({
        ok: false,
        code: "fully_booked",
        message:
          "That seating filled up just as you submitted. Please choose another time — we've suggested a few.",
        alternativeTimes: availability.slots
          .filter((slot) => slot.status === "available" || slot.status === "limited")
          .slice(0, 3)
          .map((slot) => slot.time),
      });
    }
    throw error;
  }

  // A second check catches two requests racing for the last seats. Supabase
  // also enforces this atomically with a trigger and advisory lock; the local
  // store is serialised, but the re-check keeps both paths honest.
  const afterCreate = await store.listReservations({
    fromDate: input.reservationDate,
    toDate: input.reservationDate,
  });
  const occupying = afterCreate.filter(
    (row) =>
      row.reservationTime === input.reservationTime &&
      ["pending", "confirmed", "seated"].includes(row.status),
  );
  const covers = occupying.reduce((sum, row) => sum + row.partySize, 0);
  if (
    covers > settings.reservation.maxCoversPerSlot ||
    occupying.length > settings.reservation.maxBookingsPerSlot
  ) {
    await store.updateReservation(reservation.id, {
      status: "cancelled",
      adminNotes: "Automatically released: the seating filled up at the same moment.",
    });
    const availability = getDayAvailability({
      date: input.reservationDate,
      partySize: input.partySize,
      settings,
      reservations: afterCreate.filter((row) => row.id !== reservation.id),
    });
    throw new BookingError({
      ok: false,
      code: "fully_booked",
      message:
        "That seating filled up just as you submitted. Please choose another time — we've suggested a few.",
      alternativeTimes: availability.slots
        .filter((slot) => slot.status === "available" || slot.status === "limited")
        .slice(0, 3)
        .map((slot) => slot.time),
    });
  }

  return { reservation };
}
