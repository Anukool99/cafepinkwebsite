# WhatsApp templates — Café Pink

The reservation flow uses Meta's WhatsApp Cloud API with **approved message
templates**. Templates are required because messages are business-initiated
and fall outside the 24-hour customer service window.

Everything lives in `src/lib/whatsapp.ts`. Template names can be overridden
with environment variables (see `.env.example`).

> Messages are only sent when `WHATSAPP_PHONE_NUMBER_ID` and
> `WHATSAPP_ACCESS_TOKEN` are set. Without them the app runs in **log-only
> mode**: every message that would have been sent is recorded in
> `reservation_notifications` and shown on the admin dashboard.

## 1. `reservation_received`

Sent to the guest immediately after a request is submitted. It deliberately
does **not** say the table is confirmed.

```
Hello {{1}},

We've received your table request at Café Pink.

Reference: {{2}}
Date: {{3}}
Time: {{4}}
Guests: {{5}}

Your booking is pending — our team will review it and confirm on this
number shortly. If you need us sooner, just reply to this message.
```

Parameters (in order): guest name, reference, date, time, party size.

## 2. `new_reservation_alert`

Sent to the café's WhatsApp number so the team can review the request.

```
New table request — {{3}}

{{1}} · {{2}}
Date: {{4}} at {{5}}
Guests: {{6}}
Occasion: {{7}}
Notes: {{8}}

Reply in the dashboard or message the guest on WhatsApp to confirm.
```

Parameters: guest name, guest phone, reference, date, time, party size,
occasion, special requests.

## 3. `reservation_confirmed`

Sent when an admin confirms a reservation.

```
Hello {{1}},

Your table at Café Pink is confirmed.

Reference: {{2}}
Date: {{3}}
Time: {{4}}
Guests: {{5}}

We're at {{6}}, Indiranagar. We hold tables for 15 minutes — call us if
you're running late. See you soon.
```

Parameters: guest name, reference, date, time, party size, address line 1.

## 4. `reservation_cancelled`

Sent when a reservation is cancelled by the café.

```
Hello {{1}},

We're sorry to say we've had to cancel your table.

Reference: {{2}}
Date: {{3}}
Time: {{4}}

Please call us on {{5}} and we'll find you another time.
```

Parameters: guest name, reference, date, time, café phone.

## Setting up in Meta

1. Create a WhatsApp Business Account and a Meta app of type **Business**.
2. Add the **WhatsApp** product and register a business phone number.
3. In **WhatsApp → API Setup**, copy the **Phone number ID** and generate a
   permanent **System User access token** (not the 24-hour test token).
4. In **WhatsApp Manager → Message templates**, create the four templates
   above with category **Utility**, language **English (en)**, and body-only
   variables (`{{1}}`, `{{2}}`, …) in the order shown. Wait for approval.
5. Add the credentials and template names to the environment.
6. Send a test booking to verify the notification log shows `sent`. Delivery
   failures include Meta's error message in the admin log.

## Parameter notes

- Dates are formatted as `Mon, 8 Dec 2026`; times as `7:30 pm` in IST.
- Empty optional values are replaced with an em dash so Meta's template
  validation never receives an empty parameter.
- Phone numbers are normalised to `+91XXXXXXXXXX` for display and sent to the
  API without the leading `+`.
