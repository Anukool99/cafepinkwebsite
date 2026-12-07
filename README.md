# Café Pink — website & reservation desk

A complete café website with a table reservation system, staff dashboard and
WhatsApp notifications. Built as a real application, not a landing page.

Warm, editorial design (cream, espresso, terracotta), Supabase persistence,
server-side availability checks, and a booking flow that keeps the "request vs
confirmed" distinction honest.

---

## What's inside

**Guest-facing**
- Home with editorial hero, story, featured menu, experience, gallery lightbox,
  reservation CTA and contact/map section
- Story, Menu (sticky category navigation, vegetarian indicators, availability),
  Gallery (lightbox + keyboard navigation) and Contact pages
- Reservation flow with live availability, Indian phone validation, capacity
  checks, date picker, quick-date shortcuts and mobile-first layout
- Confirmation page with a unique reference, pending-status messaging, WhatsApp
  contact and add-to-calendar (.ics) download

**Staff dashboard** (`/admin`)
- Email/password sign-in (Supabase Auth, with a local dev fallback)
- Overview: pending requests, covers today, menu health, today's service and a
  WhatsApp delivery log
- Reservations: search, status/date filters, confirmation dialog, internal
  notes, CSV export, quick confirm/seat/cancel actions
- Menu: category & dish CRUD, drag-free reordering, availability and featured
  toggles, image URL or file upload
- Settings: identity, contact details, map links, opening hours, reservation
  capacity rules, blocked dates and notices

**Infrastructure**
- Supabase Postgres schema + RLS + public storage bucket (`supabase/schema.sql`)
- Seed script for launch content (`npm run db:seed`)
- Meta WhatsApp Cloud API templates, parameter mapping and a notification log
- In-memory rate limiting on bookings and admin login
- IST-aware availability engine (timezone-safe "today", lead time, last
  seating, advance window, blocked dates, per-slot covers/tables)
- SEO metadata and accessible, responsive components

---

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + custom design tokens |
| Components | shadcn/ui-style primitives on Radix UI |
| Icons | Lucide React |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Forms | React Hook Form + Zod |
| Notifications | Sonner |
| Dates | date-fns + date-fns-tz |
| WhatsApp | Meta WhatsApp Cloud API |
| Deployment | Vercel |

---

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

**No Supabase keys? Everything still works.** The app falls back to a JSON
database at `.data/db.json`, seeded with the café settings, menu and a handful
of demo reservations. Create, confirm and edit bookings; changes persist
across restarts.

Sign in to the dashboard at `/admin/login`:

```
email:    admin@cafepink.in
password: cafepink
```

(These defaults only apply in local mode. Set `ADMIN_EMAIL` / `ADMIN_PASSWORD`
to change them; the password is never rendered in production builds.)

If you run a **production build** (`npm run build && npm start`) without
Supabase, set `ADMIN_PASSWORD` (and ideally `ADMIN_SESSION_SECRET`) first —
the development fallback password is disabled in production. Cookies are
marked `Secure` automatically when the request arrives over HTTPS.

---

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/schema.sql` in full. This creates the
   tables, indexes, triggers, RLS policies and the public `menu-images` bucket.
3. Copy the project URL, anon key and service role key into `.env.local`
   (see `.env.example`).
4. Seed the menu and settings:

```bash
npm install
npm run db:seed
```

5. In **Authentication → Users**, add a staff user with email + password. Add
   `/admin` sign-ins to the `ADMIN_EMAILS` allowlist if you want to restrict
   access (comma-separated, optional).
6. Restart `npm run dev`. The Settings page will report **Supabase Postgres**
   and the local demo database is no longer used.

### Auth model

- Staff sign in with Supabase Auth (`signInWithPassword`) via `@supabase/ssr`,
  which stores the session in httpOnly cookies.
- All write operations go through server route handlers that require an admin
  session and use the **service role** key server-side. The key never reaches
  the browser.
- Public reads (menu/settings) could use the anon key because RLS allows only
  active content; the app currently reads them server-side for simplicity.
- `ADMIN_EMAILS` is an optional second gate on top of Supabase Auth.

---

## WhatsApp notifications

Full setup, template copy and parameter order: **`docs/whatsapp-templates.md`**.

Flow:

1. Guest submits a request → `reservation_received` to the guest **and**
   `new_reservation_alert` to the café.
2. Staff confirms/cancels in the dashboard → `reservation_confirmed` or
   `reservation_cancelled` to the guest.

Every send attempt is written to `reservation_notifications` (or the local
database) with `sent`, `failed` or `skipped`. The dashboard shows the latest
messages and the Settings page shows whether the API is live. Without
credentials, bookings still work — messages are logged as `skipped`.

Set `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN` to go live. Optional
overrides: `WHATSAPP_GRAPH_VERSION`, `WHATSAPP_TEMPLATE_LANGUAGE`,
`WHATSAPP_TEMPLATE_RECEIVED`, `WHATSAPP_TEMPLATE_CONFIRMED`,
`WHATSAPP_TEMPLATE_CANCELLED`, `WHATSAPP_TEMPLATE_ADMIN_ALERT`.

---

## Reservation rules

Configurable in **Admin → Settings → Reservation rules**:

| Rule | Default | Behaviour |
| --- | --- | --- |
| Slot interval | 30 min | Times generated from opening to last seating |
| Table duration | 90 min | Used in calendar invites and messaging |
| Max party size | 8 | Larger groups are pointed to WhatsApp |
| Covers per slot | 20 | Sum of pending + confirmed + seated parties |
| Bookings per slot | 6 | Independent table-count guard |
| Advance window | 45 days | Date picker + API both enforce |
| Minimum notice | 90 min | Guards same-day bookings in IST |
| Last seating | 60 min before close | No slots after this |
| Blocked dates | — | Admin-managed closures |

A submitted request is always created with `status = 'pending'` and is never
presented to the guest as confirmed. Capacity is checked server-side at write
time as well as when the availability endpoint is called, and duplicate
double-taps within two minutes return the original booking.

**Timezone:** all checks use `Asia/Kolkata` (`CAFE_TIME_ZONE` override) so
"today" and lead times are correct on UTC hosts like Vercel.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | prod | Canonical URL for metadata |
| `NEXT_PUBLIC_SUPABASE_URL` | prod | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | prod | Supabase Auth (browser/server session) |
| `SUPABASE_SERVICE_ROLE_KEY` | prod | Server-side data access + storage uploads |
| `SUPABASE_MENU_BUCKET` | no | Storage bucket (default `menu-images`) |
| `ADMIN_EMAILS` | no | Comma-separated staff allowlist |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | local | Dev fallback credentials |
| `ADMIN_SESSION_SECRET` | prod (local auth) | HMAC key for the dev session cookie |
| `CAFE_TIME_ZONE` | no | IANA timezone, default `Asia/Kolkata` |
| `WHATSAPP_*` | no | Cloud API credentials and template names |

---

## Deploy to Vercel

1. Push the repository and import it into Vercel.
2. Add the environment variables above (at minimum the four Supabase values,
   `NEXT_PUBLIC_SITE_URL`, `ADMIN_SESSION_SECRET` if you keep the local auth
   fallback, and the WhatsApp credentials if you're sending messages).
3. Run `supabase/schema.sql` and `npm run db:seed` against the production
   project **before** the first deploy.
4. Deploy. Add the production domain as a Supabase Auth redirect URL if you
   later add password resets.

**Important:** do not deploy without Supabase. The local JSON fallback is
development-only; Vercel's filesystem is ephemeral. Menu photo uploads also
require the Supabase Storage bucket in production.

---

## Project structure

```
src/
  app/
    (site)/            Public pages (home, story, menu, gallery, contact,
                       reserve, reservations/[reference])
    admin/
      login/           Staff sign-in
      (dashboard)/     Guarded dashboard + reservations/menu/settings
    api/
      availability/    Public slot availability
      reservations/    Booking creation + .ics download
      admin/           Auth, reservations, menu CRUD, upload, settings
  components/
    site/              Public UI (hero, menu, gallery, reservation form…)
    admin/             Dashboard UI (tables, menu manager, settings)
    ui/                Radix/shadcn-style primitives
  lib/
    config/            Brand content, images, default settings & menu
    data/              Data layer: Supabase adapter + local JSON fallback
    reservations/      Availability engine + booking service
    auth.ts            Supabase/cookie admin sessions
    whatsapp.ts        Cloud API client + notification log
    validation.ts      Zod schemas (bookings, menu, settings)
supabase/schema.sql    Database, RLS, storage bucket
scripts/seed-supabase.ts
docs/whatsapp-templates.md
```

---

## Design notes

- **Palette:** cream `#F8F5EF`, espresso `#33251F`, clay `#8B7665`, terracotta
  `#A66B4E`, sage `#7D846B`, sand `#E9E2D8`.
- **Type:** Fraunces (editorial serif, normal + italic) and DM Sans, loaded with
  `next/font` for zero layout shift.
- **Photography:** curated Unsplash URLs in `src/lib/config/content.ts`. Replace
  them with your own photos (or an admin-uploaded URL for menu items) without
  touching layout code.
- **Copy & operational details:** seeded from `src/lib/config/defaults.ts` and
  editable in the dashboard thereafter. No café-specific strings are hardcoded
  in components beyond small editorial labels.
- Motion is limited to fade-ups on the hero, slow image scaling, and a marquee;
  everything respects `prefers-reduced-motion`.

---

## Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm start          # production server
npm run lint       # ESLint
npm run db:seed    # seed Supabase from the config defaults
```
