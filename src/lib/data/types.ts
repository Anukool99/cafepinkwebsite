import type {
  CafeSettings,
  MenuCategory,
  MenuItem,
  NotificationLog,
  Reservation,
  ReservationStatus,
} from "@/lib/types";

export type ReservationFilter = {
  fromDate?: string;
  toDate?: string;
  status?: ReservationStatus;
};

export type NewNotification = Omit<NotificationLog, "id" | "createdAt">;

export interface DataStore {
  getSettings(): Promise<CafeSettings>;
  updateSettings(settings: CafeSettings): Promise<CafeSettings>;

  listCategories(includeInactive?: boolean): Promise<MenuCategory[]>;
  createCategory(input: Omit<MenuCategory, "id">): Promise<MenuCategory>;
  updateCategory(id: string, patch: Partial<MenuCategory>): Promise<MenuCategory>;
  deleteCategory(id: string): Promise<void>;

  listMenuItems(activeOnly?: boolean): Promise<MenuItem[]>;
  createMenuItem(input: Omit<MenuItem, "id">): Promise<MenuItem>;
  updateMenuItem(id: string, patch: Partial<MenuItem>): Promise<MenuItem>;
  deleteMenuItem(id: string): Promise<void>;

  listReservations(filter?: ReservationFilter): Promise<Reservation[]>;
  getReservation(id: string): Promise<Reservation | null>;
  getReservationByReference(reference: string): Promise<Reservation | null>;
  findReservationByReference(reference: string): Promise<Reservation | null>;
  createReservation(
    input: Omit<Reservation, "id" | "createdAt" | "updatedAt">,
    validate?: (existing: Reservation[]) => boolean,
  ): Promise<Reservation>;
  updateReservation(id: string, patch: Partial<Reservation>): Promise<Reservation>;

  logNotification(input: NewNotification): Promise<void>;
  listNotifications(reservationId?: string): Promise<NotificationLog[]>;
}
