import { after, NextResponse } from "next/server";

import { adminGuard, jsonError, serverError, zodErrorResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { reservationStatusSchema } from "@/lib/validation";
import { notifyReservationStatus } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const parsed = reservationStatusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const store = getStore();
    const existing = await store.getReservation(id);
    if (!existing) return jsonError("Reservation not found.", 404);

    const reservation = await store.updateReservation(id, {
      status: parsed.data.status,
      ...(parsed.data.adminNotes !== undefined
        ? { adminNotes: parsed.data.adminNotes }
        : {}),
    });

    if (parsed.data.status !== existing.status) {
      const settings = await store.getSettings();
      after(async () => {
        try {
          await notifyReservationStatus(reservation, settings);
        } catch (error) {
          console.error("[whatsapp] status notification failed", error);
        }
      });
    }

    return NextResponse.json({ reservation });
  } catch (error) {
    return serverError("update reservation", error);
  }
}
