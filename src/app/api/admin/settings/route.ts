import { NextResponse } from "next/server";

import { adminGuard, serverError, zodErrorResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { settingsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const settings = {
      ...parsed.data,
      hours: [...parsed.data.hours].sort((a, b) => a.day - b.day),
      reservation: {
        ...parsed.data.reservation,
        blockedDates: Array.from(new Set(parsed.data.reservation.blockedDates)).sort(),
      },
    };
    const saved = await getStore().updateSettings(settings);
    return NextResponse.json({ settings: saved });
  } catch (error) {
    return serverError("update settings", error);
  }
}
