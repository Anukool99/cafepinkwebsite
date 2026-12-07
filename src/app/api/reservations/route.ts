import { after, NextResponse } from "next/server";

import { getStore } from "@/lib/data";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { BookingError, createReservationRequest } from "@/lib/reservations/service";
import { reservationRequestSchema } from "@/lib/validation";
import { notifyNewReservation } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limit = rateLimit(`reservation:${clientKey(request)}`, 8, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      {
        error:
          "We've received a few requests from this connection. Please wait a little before trying again, or call us directly.",
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = reservationRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please check the booking details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const { reservation } = await createReservationRequest(parsed.data);
    const settings = await getStore().getSettings();

    after(async () => {
      try {
        await notifyNewReservation(reservation, settings);
      } catch (error) {
        console.error("[whatsapp] notification failed", error);
      }
    });

    return NextResponse.json(
      {
        reservation,
        message:
          "Your request is with us. We'll confirm on WhatsApp shortly — this is not a confirmed booking yet.",
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof BookingError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          alternativeTimes: error.alternativeTimes ?? [],
        },
        { status: 409 },
      );
    }

    console.error("[reservations] create failed", error);
    if (
      error instanceof Error &&
      (error.message.includes("SLOT_FULL") || error.message.includes("reservation_capacity"))
    ) {
      return NextResponse.json(
        {
          error:
            "That seating filled up just as you submitted. Please choose another time.",
          code: "fully_booked",
        },
        { status: 409 },
      );
    }
    const message =
      error instanceof Error && error.message.includes("Supabase")
        ? "We couldn't save your request right now. Please try again, or message us on WhatsApp."
        : "Something went wrong while saving your request. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
