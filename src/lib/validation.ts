import { z } from "zod";

const phonePattern = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeIndianPhone(value: string): string {
  const digits = value.replace(/[^\d]/g, "");
  const lastTen = digits.slice(-10);
  return `+91${lastTen}`;
}

export const reservationRequestSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, "Please tell us your name.")
    .max(80, "That name is a little too long.")
    .regex(/^[\p{L}\p{M} .'’-]+$/u, "Please use letters for the name."),
  phone: z
    .string()
    .trim()
    .min(10, "Please enter a valid mobile number.")
    .refine((value) => phonePattern.test(value.replace(/[\s()-]/g, "")), {
      message: "Enter a valid Indian mobile number (10 digits, starting 6–9).",
    })
    .transform(normalizeIndianPhone),
  email: z
    .string()
    .trim()
    .max(120)
    .email("That email address doesn't look right.")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  partySize: z.coerce
    .number()
    .int("Choose a whole number of guests.")
    .min(1, "At least one guest, please.")
    .max(20, "For groups this large, please message us directly."),
  reservationDate: z
    .string()
    .regex(datePattern, "Choose a valid date.")
    .refine((value) => !Number.isNaN(new Date(`${value}T12:00:00`).getTime()), {
      message: "Choose a valid date.",
    }),
  reservationTime: z.string().regex(timePattern, "Choose a seating time."),
  occasion: z
    .enum(["casual", "birthday", "anniversary", "date_night", "business", "celebration"])
    .optional(),
  specialRequests: z
    .string()
    .trim()
    .max(500, "Please keep notes under 500 characters.")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export type ReservationRequest = z.infer<typeof reservationRequestSchema>;

export const reservationStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "seated", "completed", "cancelled", "no_show"]),
  adminNotes: z.string().trim().max(1000).optional(),
});

export const timeStringSchema = z.string().regex(timePattern, "Use 24-hour HH:mm format.");
export const dateStringSchema = z.string().regex(datePattern, "Use YYYY-MM-DD format.");

const imageUrlSchema = z
  .string()
  .trim()
  .max(600)
  .refine(
    (value) => value.startsWith("/uploads/") || /^https?:\/\/\S+$/i.test(value),
    "Enter a valid image URL (https://…) or upload a photo.",
  );

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(60),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  description: z.string().trim().max(240).default(""),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const categoryPatchSchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(60).optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.")
    .optional(),
  description: z.string().trim().max(240).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional(),
});

export const menuItemSchema = z.object({
  categoryId: z.string().trim().min(1, "Choose a category."),
  name: z.string().trim().min(2, "Dish name is required.").max(80),
  description: z.string().trim().max(400).default(""),
  price: z.coerce.number().int().min(0, "Price cannot be negative.").max(100000),
  imageUrl: imageUrlSchema,
  isVegetarian: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const menuItemPatchSchema = z.object({
  categoryId: z.string().trim().min(1, "Choose a category.").optional(),
  name: z.string().trim().min(2, "Dish name is required.").max(80).optional(),
  description: z.string().trim().max(400).optional(),
  price: z.coerce.number().int().min(0, "Price cannot be negative.").max(100000).optional(),
  imageUrl: imageUrlSchema.optional(),
  isVegetarian: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
});

const dayHoursSchema = z.object({
  day: z.number().int().min(0).max(6),
  open: timeStringSchema,
  close: timeStringSchema,
  closed: z.boolean(),
});

export const settingsSchema = z.object({
  name: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(400),
  phone: z.string().trim().min(6).max(30),
  whatsapp: z.string().trim().min(6).max(30),
  email: z.string().trim().email(),
  address: z.object({
    line1: z.string().trim().min(2).max(120),
    line2: z.string().trim().max(120),
    city: z.string().trim().min(2).max(60),
    postalCode: z.string().trim().min(3).max(12),
    country: z.string().trim().min(2).max(60),
  }),
  mapsUrl: z.string().trim().url(),
  mapEmbedUrl: z.string().trim().url(),
  instagramUrl: z.union([z.string().trim().url(), z.literal("")]),
  facebookUrl: z.union([z.string().trim().url(), z.literal("")]),
  hours: z.array(dayHoursSchema).length(7, "Seven days of opening hours are required."),
  reservation: z.object({
    slotIntervalMinutes: z.coerce.number().int().min(15).max(120),
    durationMinutes: z.coerce.number().int().min(30).max(240),
    maxPartySize: z.coerce.number().int().min(1).max(30),
    maxCoversPerSlot: z.coerce.number().int().min(1).max(300),
    maxBookingsPerSlot: z.coerce.number().int().min(1).max(100),
    advanceBookingDays: z.coerce.number().int().min(1).max(365),
    minLeadTimeMinutes: z.coerce.number().int().min(0).max(1440),
    lastSeatingBeforeCloseMinutes: z.coerce.number().int().min(0).max(240),
    blockedDates: z
      .array(z.string().regex(datePattern, "Use YYYY-MM-DD for blocked dates."))
      .max(120),
    specialNotice: z.string().trim().max(200),
  }),
  announcement: z.string().trim().max(200),
});

export const availabilityQuerySchema = z.object({
  date: dateStringSchema,
  partySize: z.coerce.number().int().min(1).max(30).default(2),
});
