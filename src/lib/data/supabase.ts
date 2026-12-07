import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { defaultSettings } from "@/lib/config/defaults";
import type {
  CafeSettings,
  MenuCategory,
  MenuItem,
  NotificationLog,
  Reservation,
} from "@/lib/types";
import type { DataStore, NewNotification, ReservationFilter } from "./types";

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
};

type ItemRow = {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_vegetarian: boolean;
  is_featured: boolean;
  is_available: boolean;
  sort_order: number;
};

type ReservationRow = {
  id: string;
  reference: string;
  guest_name: string;
  phone: string;
  email: string | null;
  party_size: number;
  reservation_date: string;
  reservation_time: string;
  occasion: Reservation["occasion"];
  special_requests: string | null;
  status: Reservation["status"];
  source: Reservation["source"];
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};

type NotificationRow = {
  id: string;
  reservation_id: string;
  channel: NotificationLog["channel"];
  template: string;
  recipient: string;
  status: NotificationLog["status"];
  error: string | null;
  created_at: string;
};

const toCategory = (row: CategoryRow): MenuCategory => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  description: row.description,
  sortOrder: row.sort_order,
  isActive: row.is_active,
});

const toItem = (row: ItemRow): MenuItem => ({
  id: row.id,
  categoryId: row.category_id,
  name: row.name,
  description: row.description,
  price: Number(row.price),
  imageUrl: row.image_url,
  isVegetarian: row.is_vegetarian,
  isFeatured: row.is_featured,
  isAvailable: row.is_available,
  sortOrder: row.sort_order,
});

const toReservation = (row: ReservationRow): Reservation => ({
  id: row.id,
  reference: row.reference,
  guestName: row.guest_name,
  phone: row.phone,
  email: row.email,
  partySize: row.party_size,
  reservationDate: row.reservation_date,
  reservationTime: row.reservation_time.slice(0, 5),
  occasion: row.occasion,
  specialRequests: row.special_requests,
  status: row.status,
  source: row.source,
  adminNotes: row.admin_notes,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const toNotification = (row: NotificationRow): NotificationLog => ({
  id: row.id,
  reservationId: row.reservation_id,
  channel: row.channel,
  template: row.template,
  recipient: row.recipient,
  status: row.status,
  error: row.error,
  createdAt: row.created_at,
});

function reservationPatchToRow(patch: Partial<Reservation>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (patch.reference !== undefined) row.reference = patch.reference;
  if (patch.guestName !== undefined) row.guest_name = patch.guestName;
  if (patch.phone !== undefined) row.phone = patch.phone;
  if (patch.email !== undefined) row.email = patch.email;
  if (patch.partySize !== undefined) row.party_size = patch.partySize;
  if (patch.reservationDate !== undefined) row.reservation_date = patch.reservationDate;
  if (patch.reservationTime !== undefined) row.reservation_time = patch.reservationTime;
  if (patch.occasion !== undefined) row.occasion = patch.occasion;
  if (patch.specialRequests !== undefined) row.special_requests = patch.specialRequests;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.source !== undefined) row.source = patch.source;
  if (patch.adminNotes !== undefined) row.admin_notes = patch.adminNotes;
  return row;
}

function createServiceClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase service credentials are not configured.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

let cachedClient: SupabaseClient | null = null;
function client(): SupabaseClient {
  if (!cachedClient) cachedClient = createServiceClient();
  return cachedClient;
}

export const supabaseStore: DataStore = {
  async getSettings() {
    const { data, error } = await client()
      .from("cafe_settings")
      .select("data")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw new Error(`Could not load settings: ${error.message}`);
    if (!data?.data) return defaultSettings;
    return { ...defaultSettings, ...(data.data as CafeSettings) };
  },

  async updateSettings(settings) {
    const { error } = await client()
      .from("cafe_settings")
      .upsert({ id: 1, data: settings, updated_at: new Date().toISOString() });
    if (error) throw new Error(`Could not save settings: ${error.message}`);
    return settings;
  },

  async listCategories(includeInactive = false) {
    let query = client().from("menu_categories").select("*").order("sort_order");
    if (!includeInactive) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (error) throw new Error(`Could not load menu categories: ${error.message}`);
    return ((data ?? []) as CategoryRow[]).map(toCategory);
  },

  async createCategory(input) {
    const id = crypto.randomUUID();
    const { data, error } = await client()
      .from("menu_categories")
      .insert({
        id,
        name: input.name,
        slug: input.slug,
        description: input.description,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(`Could not create category: ${error?.message}`);
    return toCategory(data as CategoryRow);
  },

  async updateCategory(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.slug !== undefined) row.slug = patch.slug;
    if (patch.description !== undefined) row.description = patch.description;
    if (patch.sortOrder !== undefined) row.sort_order = patch.sortOrder;
    if (patch.isActive !== undefined) row.is_active = patch.isActive;

    const { data, error } = await client()
      .from("menu_categories")
      .update(row)
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(`Could not update category: ${error?.message}`);
    return toCategory(data as CategoryRow);
  },

  async deleteCategory(id) {
    const { error: itemsError } = await client().from("menu_items").delete().eq("category_id", id);
    if (itemsError) throw new Error(`Could not delete category items: ${itemsError.message}`);
    const { error } = await client().from("menu_categories").delete().eq("id", id);
    if (error) throw new Error(`Could not delete category: ${error.message}`);
  },

  async listMenuItems(activeOnly = false) {
    const [{ data: items, error: itemsError }, { data: categories, error: categoriesError }] =
      await Promise.all([
        client().from("menu_items").select("*").order("sort_order"),
        client().from("menu_categories").select("id").eq("is_active", true),
      ]);
    if (itemsError) throw new Error(`Could not load menu: ${itemsError.message}`);
    if (categoriesError) throw new Error(`Could not load categories: ${categoriesError.message}`);
    const activeIds = new Set(((categories ?? []) as { id: string }[]).map((category) => category.id));
    return ((items ?? []) as ItemRow[])
      .map(toItem)
      .filter((item) => (activeOnly ? item.isAvailable && activeIds.has(item.categoryId) : true));
  },

  async createMenuItem(input) {
    const id = crypto.randomUUID();
    const { data, error } = await client()
      .from("menu_items")
      .insert({
        id,
        category_id: input.categoryId,
        name: input.name,
        description: input.description,
        price: input.price,
        image_url: input.imageUrl,
        is_vegetarian: input.isVegetarian,
        is_featured: input.isFeatured,
        is_available: input.isAvailable,
        sort_order: input.sortOrder,
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(`Could not create menu item: ${error?.message}`);
    return toItem(data as ItemRow);
  },

  async updateMenuItem(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.categoryId !== undefined) row.category_id = patch.categoryId;
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.description !== undefined) row.description = patch.description;
    if (patch.price !== undefined) row.price = patch.price;
    if (patch.imageUrl !== undefined) row.image_url = patch.imageUrl;
    if (patch.isVegetarian !== undefined) row.is_vegetarian = patch.isVegetarian;
    if (patch.isFeatured !== undefined) row.is_featured = patch.isFeatured;
    if (patch.isAvailable !== undefined) row.is_available = patch.isAvailable;
    if (patch.sortOrder !== undefined) row.sort_order = patch.sortOrder;

    const { data, error } = await client()
      .from("menu_items")
      .update(row)
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(`Could not update menu item: ${error?.message}`);
    return toItem(data as ItemRow);
  },

  async deleteMenuItem(id) {
    const { error } = await client().from("menu_items").delete().eq("id", id);
    if (error) throw new Error(`Could not delete menu item: ${error.message}`);
  },

  async listReservations(filter: ReservationFilter = {}) {
    let query = client()
      .from("reservations")
      .select("*")
      .order("reservation_date")
      .order("reservation_time")
      .limit(1000);
    if (filter.fromDate) query = query.gte("reservation_date", filter.fromDate);
    if (filter.toDate) query = query.lte("reservation_date", filter.toDate);
    if (filter.status) query = query.eq("status", filter.status);
    const { data, error } = await query;
    if (error) throw new Error(`Could not load reservations: ${error.message}`);
    return ((data ?? []) as ReservationRow[]).map(toReservation);
  },

  async getReservation(id) {
    const { data, error } = await client()
      .from("reservations")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`Could not load reservation: ${error.message}`);
    return data ? toReservation(data as ReservationRow) : null;
  },

  async findReservationByReference(reference) {
    const { data, error } = await client()
      .from("reservations")
      .select("*")
      .eq("reference", reference.trim().toUpperCase())
      .maybeSingle();
    if (error) throw new Error(`Could not load reservation: ${error.message}`);
    return data ? toReservation(data as ReservationRow) : null;
  },

  async getReservationByReference(reference) {
    return supabaseStore.findReservationByReference(reference);
  },

  async createReservation(input) {    const { data, error } = await client()
      .from("reservations")
      .insert({
        id: crypto.randomUUID(),
        reference: input.reference,
        guest_name: input.guestName,
        phone: input.phone,
        email: input.email,
        party_size: input.partySize,
        reservation_date: input.reservationDate,
        reservation_time: input.reservationTime,
        occasion: input.occasion,
        special_requests: input.specialRequests,
        status: input.status,
        source: input.source,
        admin_notes: input.adminNotes,
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(`Could not save reservation: ${error?.message}`);
    return toReservation(data as ReservationRow);
  },

  async updateReservation(id, patch) {
    const row = {
      ...reservationPatchToRow(patch),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await client()
      .from("reservations")
      .update(row)
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(`Could not update reservation: ${error?.message}`);
    return toReservation(data as ReservationRow);
  },

  async logNotification(input: NewNotification) {
    const { error } = await client().from("reservation_notifications").insert({
      reservation_id: input.reservationId,
      channel: input.channel,
      template: input.template,
      recipient: input.recipient,
      status: input.status,
      error: input.error,
    });
    if (error) {
      // Logging must never break a booking flow.
      console.error("[whatsapp] could not write notification log", error.message);
    }
  },

  async listNotifications(reservationId) {
    let query = client()
      .from("reservation_notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (reservationId) query = query.eq("reservation_id", reservationId);
    const { data, error } = await query;
    if (error) throw new Error(`Could not load notifications: ${error.message}`);
    return ((data ?? []) as NotificationRow[]).map(toNotification);
  },
};
