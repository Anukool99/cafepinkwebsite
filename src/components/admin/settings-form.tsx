"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, Loader2, MessageCircle, Plus, Save, X } from "lucide-react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { CafeSettings } from "@/lib/types";
import { settingsSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function SettingsForm({
  settings,
  mode,
  whatsappConfigured,
}: {
  settings: CafeSettings;
  mode: "supabase" | "local";
  whatsappConfigured: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [newBlockedDate, setNewBlockedDate] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CafeSettings>({
    resolver: zodResolver(settingsSchema) as Resolver<CafeSettings>,
    defaultValues: settings,
  });

  const hours = watch("hours");
  const blockedDates = watch("reservation.blockedDates") ?? [];

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not save settings.");
      toast.success("Settings saved. The site is up to date.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  });

  const addBlockedDate = () => {
    if (!newBlockedDate) return;
    if (blockedDates.includes(newBlockedDate)) {
      toast.error("That date is already blocked.");
      return;
    }
    setValue("reservation.blockedDates", [...blockedDates, newBlockedDate].sort(), {
      shouldDirty: true,
    });
    setNewBlockedDate("");
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-espresso/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">The café</p>
          <h1 className="display mt-2 text-[clamp(2rem,3.4vw,2.9rem)]">Settings.</h1>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-clay">
            Contact details, opening hours and booking rules. Everything here appears
            across the website and in WhatsApp messages.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isDirty && (
            <span className="hidden text-[9px] uppercase tracking-[0.14em] text-terracotta sm:block">
              Unsaved changes
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 bg-espresso px-5 text-[9px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-espresso-soft disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" strokeWidth={1.5} />}
            Save settings
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Section title="Identity" description="How the café introduces itself.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Café name" error={errors.name?.message}>
                <Input {...register("name")} />
              </Field>
              <Field label="Tagline" error={errors.tagline?.message}>
                <Input {...register("tagline")} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Short description" error={errors.description?.message}>
                  <Textarea {...register("description")} className="min-h-[80px]" />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Announcement strip" error={errors.announcement?.message}>
                  <Input {...register("announcement")} />
                </Field>
              </div>
            </div>
          </Section>

          <Section title="Contact & location" description="Used on the contact page, footer and WhatsApp.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Phone" error={errors.phone?.message}>
                <Input {...register("phone")} />
              </Field>
              <Field label="WhatsApp number" error={errors.whatsapp?.message}>
                <Input {...register("whatsapp")} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Email" error={errors.email?.message}>
                  <Input type="email" {...register("email")} />
                </Field>
              </div>
              <Field label="Address line 1" error={errors.address?.line1?.message}>
                <Input {...register("address.line1")} />
              </Field>
              <Field label="Address line 2" error={errors.address?.line2?.message}>
                <Input {...register("address.line2")} />
              </Field>
              <Field label="City" error={errors.address?.city?.message}>
                <Input {...register("address.city")} />
              </Field>
              <Field label="Postal code" error={errors.address?.postalCode?.message}>
                <Input {...register("address.postalCode")} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Maps link" error={errors.mapsUrl?.message}>
                  <Input {...register("mapsUrl")} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Map embed URL" error={errors.mapEmbedUrl?.message}>
                  <Input {...register("mapEmbedUrl")} />
                </Field>
              </div>
              <Field label="Instagram URL" error={errors.instagramUrl?.message}>
                <Input {...register("instagramUrl")} placeholder="https://instagram.com/…" />
              </Field>
              <Field label="Facebook URL" error={errors.facebookUrl?.message}>
                <Input {...register("facebookUrl")} placeholder="https://facebook.com/…" />
              </Field>
            </div>
          </Section>

          <Section
            title="Opening hours"
            description="Closed days are removed from the booking calendar automatically."
          >
            <div className="divide-y divide-espresso/10">
              {hours.map((entry, index) => (
                <div
                  key={entry.day}
                  className="grid grid-cols-[1fr_auto] items-center gap-4 py-3 sm:grid-cols-[110px_1fr_1fr_auto]"
                >
                  <p className="text-[11px] uppercase tracking-[0.12em] text-espresso/70">
                    {DAYS[entry.day]}
                  </p>
                  <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                    <Input
                      type="time"
                      {...register(`hours.${index}.open`)}
                      disabled={entry.closed}
                      className="h-9 text-[12px]"
                      aria-label={`${DAYS[entry.day]} opening time`}
                    />
                    <span className="text-[10px] text-clay">to</span>
                    <Input
                      type="time"
                      {...register(`hours.${index}.close`)}
                      disabled={entry.closed}
                      className="h-9 text-[12px]"
                      aria-label={`${DAYS[entry.day]} closing time`}
                    />
                  </div>
                  <label className="col-span-1 flex items-center justify-end gap-2 text-[9px] uppercase tracking-[0.1em] text-clay sm:col-span-1">
                    Closed
                    <Switch
                      checked={entry.closed}
                      onCheckedChange={(checked) =>
                        setValue(`hours.${index}.closed`, checked, { shouldDirty: true })
                      }
                    />
                  </label>
                </div>
              ))}
            </div>
            <FieldError>
              {errors.hours?.message ?? errors.hours?.root?.message}
            </FieldError>
          </Section>

          <Section
            title="Reservation rules"
            description="These guard rails keep the room comfortable — and the kitchen sane."
          >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <NumberField label="Slot interval (min)" error={errors.reservation?.slotIntervalMinutes?.message}>
                <Input type="number" {...register("reservation.slotIntervalMinutes", { valueAsNumber: true })} />
              </NumberField>
              <NumberField label="Table duration (min)" error={errors.reservation?.durationMinutes?.message}>
                <Input type="number" {...register("reservation.durationMinutes", { valueAsNumber: true })} />
              </NumberField>
              <NumberField label="Max party size" error={errors.reservation?.maxPartySize?.message}>
                <Input type="number" {...register("reservation.maxPartySize", { valueAsNumber: true })} />
              </NumberField>
              <NumberField label="Covers per slot" error={errors.reservation?.maxCoversPerSlot?.message}>
                <Input type="number" {...register("reservation.maxCoversPerSlot", { valueAsNumber: true })} />
              </NumberField>
              <NumberField label="Bookings per slot" error={errors.reservation?.maxBookingsPerSlot?.message}>
                <Input type="number" {...register("reservation.maxBookingsPerSlot", { valueAsNumber: true })} />
              </NumberField>
              <NumberField label="Book ahead (days)" error={errors.reservation?.advanceBookingDays?.message}>
                <Input type="number" {...register("reservation.advanceBookingDays", { valueAsNumber: true })} />
              </NumberField>
              <NumberField label="Minimum notice (min)" error={errors.reservation?.minLeadTimeMinutes?.message}>
                <Input type="number" {...register("reservation.minLeadTimeMinutes", { valueAsNumber: true })} />
              </NumberField>
              <NumberField label="Last seating (min before close)" error={errors.reservation?.lastSeatingBeforeCloseMinutes?.message}>
                <Input type="number" {...register("reservation.lastSeatingBeforeCloseMinutes", { valueAsNumber: true })} />
              </NumberField>
              <div className="sm:col-span-2 lg:col-span-3">
                <Field label="Notice shown on the booking form" error={errors.reservation?.specialNotice?.message}>
                  <Input {...register("reservation.specialNotice")} />
                </Field>
              </div>
            </div>

            <div className="mt-6 border-t border-espresso/10 pt-5">
              <Label>Closed dates</Label>
              <p className="mb-3 text-[10.5px] leading-relaxed text-clay">
                Block a date for a private event or a holiday. Guests won&apos;t be able
                to request a table.
              </p>
              <div className="flex flex-wrap gap-2">
                {blockedDates.length === 0 && (
                  <span className="text-[11px] text-clay/60">No blocked dates.</span>
                )}
                {blockedDates.map((date) => (
                  <span
                    key={date}
                    className="inline-flex items-center gap-2 border border-espresso/12 bg-white/40 px-2.5 py-1.5 text-[10px] tabular-nums text-espresso/70"
                  >
                    {date}
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "reservation.blockedDates",
                          blockedDates.filter((entry) => entry !== date),
                          { shouldDirty: true },
                        )
                      }
                      aria-label={`Unblock ${date}`}
                      className="text-clay/50 hover:text-[#8c3b2e]"
                    >
                      <X className="size-3" strokeWidth={1.5} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex max-w-xs gap-2">
                <Input
                  type="date"
                  value={newBlockedDate}
                  onChange={(event) => setNewBlockedDate(event.target.value)}
                  className="h-9 text-[12px]"
                  aria-label="New blocked date"
                />
                <button
                  type="button"
                  onClick={addBlockedDate}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 border border-espresso/15 px-3 text-[9px] uppercase tracking-[0.12em] text-espresso/70 transition-colors hover:border-espresso/40"
                >
                  <Plus className="size-3" strokeWidth={1.5} />
                  Add
                </button>
              </div>
              <FieldError>{errors.reservation?.blockedDates?.message}</FieldError>
            </div>
          </Section>

          <div className="flex justify-end border-t border-espresso/10 pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center gap-2 bg-espresso px-6 text-[9px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-espresso-soft disabled:opacity-60"
            >
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" strokeWidth={1.5} />}
              Save all changes
            </button>
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="border border-espresso/10 bg-[#f8f5ef] p-5">
            <p className="text-[9px] uppercase tracking-[0.18em] text-clay">Data store</p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  mode === "supabase" ? "bg-sage" : "bg-[#b98a5e]",
                )}
              />
              <p className="font-serif text-[18px] text-espresso">
                {mode === "supabase" ? "Supabase Postgres" : "Local JSON database"}
              </p>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-clay">
              {mode === "supabase"
                ? "Connected to Supabase. Bookings, menu and settings are stored in Postgres."
                : "Supabase isn’t configured, so data lives in .data/db.json. Add your Supabase keys before deploying."}
            </p>
          </div>

          <div className="border border-espresso/10 bg-[#f8f5ef] p-5">
            <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-clay">
              <MessageCircle className="size-3" strokeWidth={1.5} />
              WhatsApp Cloud API
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  whatsappConfigured ? "bg-sage" : "bg-[#b98a5e]",
                )}
              />
              <p className="font-serif text-[18px] text-espresso">
                {whatsappConfigured ? "Sending live" : "Log-only mode"}
              </p>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-clay">
              {whatsappConfigured
                ? "Booking acknowledgements, confirmations and staff alerts are sent through Meta's Cloud API."
                : "Notifications are recorded in the dashboard but not delivered. Add WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN to enable sending."}
            </p>
          </div>

          <div className="border border-espresso/10 bg-[#f8f5ef] p-5">
            <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-clay">
              <Clock className="size-3" strokeWidth={1.5} />
              Timezone
            </p>
            <p className="mt-2 font-serif text-[18px] text-espresso">Asia / Kolkata</p>
            <p className="mt-2 text-[11px] leading-relaxed text-clay">
              All seating times, closing checks and WhatsApp dates use IST. Change
              CAFE_TIME_ZONE in the environment if you move the café.
            </p>
          </div>

          <div className="border border-espresso/10 bg-parchment/60 p-5">
            <p className="text-[9px] uppercase tracking-[0.18em] text-clay">Good practice</p>
            <ul className="mt-3 space-y-2.5 text-[11px] leading-relaxed text-clay">
              <li>Keep covers per slot realistic — it’s better to under-promise.</li>
              <li>Confirm pending requests within the hour; the guest is waiting.</li>
              <li>Mark dishes unavailable the moment they sell out.</li>
            </ul>
          </div>
        </aside>
      </div>
    </form>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-espresso/10 bg-[#f8f5ef]">
      <div className="border-b border-espresso/10 px-5 py-4">
        <h2 className="font-serif text-[20px] font-light tracking-[-0.01em] text-espresso">
          {title}
        </h2>
        {description && <p className="mt-1 text-[11px] text-clay">{description}</p>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
      <FieldError>{error}</FieldError>
    </div>
  );
}

function NumberField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
      <FieldError>{error}</FieldError>
    </div>
  );
}
