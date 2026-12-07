export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "seated"
  | "completed"
  | "cancelled"
  | "no_show";

export const RESERVATION_STATUSES: ReservationStatus[] = [
  "pending",
  "confirmed",
  "seated",
  "completed",
  "cancelled",
  "no_show",
];

export const STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  seated: "Seated",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No show",
};

export type Occasion =
  | "casual"
  | "birthday"
  | "anniversary"
  | "date_night"
  | "business"
  | "celebration";

export const OCCASIONS: { value: Occasion; label: string }[] = [
  { value: "casual", label: "Casual dining" },
  { value: "birthday", label: "Birthday" },
  { value: "anniversary", label: "Anniversary" },
  { value: "date_night", label: "Date night" },
  { value: "business", label: "Business meal" },
  { value: "celebration", label: "Celebration" },
];

export type MenuCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
};

export type MenuItem = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isVegetarian: boolean;
  isFeatured: boolean;
  isAvailable: boolean;
  sortOrder: number;
};

export type Reservation = {
  id: string;
  reference: string;
  guestName: string;
  phone: string;
  email: string | null;
  partySize: number;
  reservationDate: string; // YYYY-MM-DD
  reservationTime: string; // HH:mm
  occasion: Occasion | null;
  specialRequests: string | null;
  status: ReservationStatus;
  source: "website" | "phone" | "walk_in";
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type NotificationLog = {
  id: string;
  reservationId: string;
  channel: "whatsapp" | "email" | "sms";
  template: string;
  recipient: string;
  status: "sent" | "failed" | "skipped";
  error: string | null;
  createdAt: string;
};

export type DayHours = {
  day: number; // 0 = Sunday
  open: string; // HH:mm
  close: string; // HH:mm
  closed: boolean;
};

export type ReservationRules = {
  slotIntervalMinutes: number;
  durationMinutes: number;
  maxPartySize: number;
  maxCoversPerSlot: number;
  maxBookingsPerSlot: number;
  advanceBookingDays: number;
  minLeadTimeMinutes: number;
  lastSeatingBeforeCloseMinutes: number;
  blockedDates: string[];
  specialNotice: string;
};

export type CafeAddress = {
  line1: string;
  line2: string;
  city: string;
  postalCode: string;
  country: string;
};

export type CafeSettings = {
  name: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: CafeAddress;
  mapsUrl: string;
  mapEmbedUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  hours: DayHours[];
  reservation: ReservationRules;
  announcement: string;
};

export type ReservationInput = {
  guestName: string;
  phone: string;
  email?: string;
  partySize: number;
  reservationDate: string;
  reservationTime: string;
  occasion?: Occasion;
  specialRequests?: string;
};

export type GalleryPhoto = {
  src: string;
  alt: string;
  span?: "wide" | "tall" | "normal";
};

export type SlotStatus = "available" | "limited" | "full" | "passed";

export type TimeSlot = {
  time: string;
  label: string;
  status: SlotStatus;
  remainingSeats: number;
  remainingTables: number;
};

export type DayAvailability = {
  date: string;
  isOpen: boolean;
  closedReason: string | null;
  slots: TimeSlot[];
};

export type AdminSession = {
  email: string;
  provider: "supabase" | "local";
};
