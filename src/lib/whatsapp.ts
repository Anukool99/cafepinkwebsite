import "server-only";

import { getStore } from "@/lib/data";
import type { CafeSettings, Reservation } from "@/lib/types";
import { formatDateLabel, formatTimeLabel } from "@/lib/reservations/availability";
import { normalizeIndianPhone } from "@/lib/validation";

const GRAPH_VERSION = process.env.WHATSAPP_GRAPH_VERSION || "v21.0";

type TemplateMessage = {
  to: string;
  template: string;
  parameters: string[];
  label: string;
  reservationId: string;
};

type SendResult = { ok: boolean; skipped?: boolean; error?: string; messageId?: string };

function credentials() {
  return {
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN,
  };
}

export function isWhatsAppConfigured(): boolean {
  const { phoneNumberId, accessToken } = credentials();
  return Boolean(phoneNumberId && accessToken);
}

function templateName(key: string, fallback: string): string {
  return process.env[key] || fallback;
}

async function sendTemplate(message: TemplateMessage): Promise<SendResult> {
  const store = getStore();
  const { phoneNumberId, accessToken } = credentials();
  const recipient = normalizeIndianPhone(message.to);

  if (!phoneNumberId || !accessToken) {
    const reason = "WhatsApp Cloud API is not configured";
    console.info(`[whatsapp] skipped ${message.template} → ${recipient} (${reason})`);
    await store.logNotification({
      reservationId: message.reservationId,
      channel: "whatsapp",
      template: message.template,
      recipient,
      status: "skipped",
      error: reason,
    });
    return { ok: false, skipped: true, error: reason };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipient.replace("+", ""),
          type: "template",
          template: {
            name: message.template,
            language: {
              code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en",
            },
            components: [
              {
                type: "body",
                parameters: message.parameters.map((text) => ({
                  type: "text",
                  text: text || "—",
                })),
              },
            ],
          },
        }),
        cache: "no-store",
      },
    );

    const payload = (await response.json().catch(() => ({}))) as {
      messages?: { id: string }[];
      error?: { message?: string };
    };

    if (!response.ok) {
      const error = payload.error?.message ?? `WhatsApp API returned ${response.status}`;
      console.error(`[whatsapp] ${message.label} failed: ${error}`);
      await store.logNotification({
        reservationId: message.reservationId,
        channel: "whatsapp",
        template: message.template,
        recipient,
        status: "failed",
        error,
      });
      return { ok: false, error };
    }

    await store.logNotification({
      reservationId: message.reservationId,
      channel: "whatsapp",
      template: message.template,
      recipient,
      status: "sent",
      error: null,
    });
    return { ok: true, messageId: payload.messages?.[0]?.id };
  } catch (error) {
    const messageText = error instanceof Error ? error.message : "Unknown WhatsApp error";
    await store.logNotification({
      reservationId: message.reservationId,
      channel: "whatsapp",
      template: message.template,
      recipient,
      status: "failed",
      error: messageText,
    });
    return { ok: false, error: messageText };
  }
}

function details(reservation: Reservation) {
  return {
    reference: reservation.reference,
    date: formatDateLabel(reservation.reservationDate, "EEE, d MMM yyyy"),
    time: formatTimeLabel(reservation.reservationTime),
    party: String(reservation.partySize),
  };
}

/**
 * Sent the moment a request is placed. The customer receives an
 * acknowledgement — explicitly *not* a confirmation — and the café team
 * receives an alert to review it.
 */
export async function notifyNewReservation(
  reservation: Reservation,
  settings: CafeSettings,
): Promise<void> {
  const info = details(reservation);

  await sendTemplate({
    to: reservation.phone,
    template: templateName("WHATSAPP_TEMPLATE_RECEIVED", "reservation_received"),
    parameters: [reservation.guestName, info.reference, info.date, info.time, info.party],
    label: "reservation received (guest)",
    reservationId: reservation.id,
  });

  await sendTemplate({
    to: settings.whatsapp,
    template: templateName("WHATSAPP_TEMPLATE_ADMIN_ALERT", "new_reservation_alert"),
    parameters: [
      reservation.guestName,
      reservation.phone,
      info.reference,
      info.date,
      info.time,
      info.party,
      reservation.occasion ?? "casual",
      reservation.specialRequests ?? "None",
    ],
    label: "new reservation alert (café)",
    reservationId: reservation.id,
  });
}

export async function notifyReservationStatus(
  reservation: Reservation,
  settings: CafeSettings,
): Promise<void> {
  const info = details(reservation);

  if (reservation.status === "confirmed") {
    await sendTemplate({
      to: reservation.phone,
      template: templateName("WHATSAPP_TEMPLATE_CONFIRMED", "reservation_confirmed"),
      parameters: [
        reservation.guestName,
        info.reference,
        info.date,
        info.time,
        info.party,
        settings.address.line1,
      ],
      label: "reservation confirmed (guest)",
      reservationId: reservation.id,
    });
  }

  if (reservation.status === "cancelled") {
    await sendTemplate({
      to: reservation.phone,
      template: templateName("WHATSAPP_TEMPLATE_CANCELLED", "reservation_cancelled"),
      parameters: [reservation.guestName, info.reference, info.date, info.time, settings.phone],
      label: "reservation cancelled (guest)",
      reservationId: reservation.id,
    });
  }

  if (reservation.status === "completed" || reservation.status === "no_show") {
    // No customer message — kept for an audit trail in the notification log.
    console.info(`[whatsapp] reservation ${reservation.reference} marked ${reservation.status}`);
  }
}
