import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { addDays, format } from "date-fns";

import { defaultCategories, defaultMenuItems, defaultSettings } from "@/lib/config/defaults";
import type {
  CafeSettings,
  MenuCategory,
  MenuItem,
  NotificationLog,
  Reservation,
  ReservationStatus,
} from "@/lib/types";
import type { DataStore, NewNotification, ReservationFilter } from "./types";

type Database = {
  version: number;
  settings: CafeSettings;
  categories: MenuCategory[];
  items: MenuItem[];
  reservations: Reservation[];
  notifications: NotificationLog[];
};

const DB_PATH =
  process.env.LOCAL_DB_PATH ?? path.join(process.cwd(), ".data", "db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function withWriteLock<T>(operation: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(operation, operation);
  writeQueue = result.catch(() => undefined);
  return result;
}

function demoReservations(): Reservation[] {
  if (process.env.LOCAL_SEED_DEMO === "false") return [];

  const now = new Date();
  const today = format(now, "yyyy-MM-dd");
  const make = (
    index: number,
    name: string,
    phone: string,
    partySize: number,
    date: string,
    time: string,
    status: ReservationStatus,
    occasion: Reservation["occasion"] = "casual",
  ): Reservation => ({
    id: `demo-reservation-${index}`,
    reference: `CP-DEMO-${1000 + index}`,
    guestName: name,
    phone,
    email: null,
    partySize,
    reservationDate: date,
    reservationTime: time,
    occasion,
    specialRequests: null,
    status,
    source: "website",
    adminNotes: null,
    createdAt: new Date(now.getTime() - index * 3_600_000).toISOString(),
    updatedAt: new Date(now.getTime() - index * 3_600_000).toISOString(),
  });

  return [
    make(1, "Meera Raghavan", "+919845012345", 2, today, "12:30", "confirmed"),
    make(2, "Aditya Menon", "+919900123456", 4, today, "13:00", "pending", "business"),
    make(3, "Sara D'Souza", "+919731045678", 2, today, "19:30", "confirmed", "anniversary"),
    make(4, "Karan Shetty", "+919611223344", 3, format(addDays(now, 1), "yyyy-MM-dd"), "19:00", "pending", "birthday"),
    make(5, "Nandini Iyer", "+919480556677", 6, format(addDays(now, 2), "yyyy-MM-dd"), "20:00", "confirmed", "celebration"),
  ];
}

function seedDatabase(): Database {
  return {
    version: 1,
    settings: defaultSettings,
    categories: defaultCategories,
    items: defaultMenuItems,
    reservations: demoReservations(),
    notifications: [],
  };
}

async function readDatabase(): Promise<Database> {
  try {
    return await readFileDatabase();
  } catch (error) {
    const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
    const malformed = error instanceof SyntaxError || (error as Error).message === "Malformed local database";
    if (!missing && !malformed) throw error;

    // Several server components may request the database at the same time on
    // first boot. Seed once, then let everyone share the result.
    if (!seedPromise) {
      seedPromise = withWriteLock(async () => {
        try {
          return await readFileDatabase();
        } catch {
          const seeded = seedDatabase();
          await writeDatabase(seeded);
          return seeded;
        }
      }).finally(() => {
        seedPromise = null;
      });
    }
    return seedPromise;
  }
}

let seedPromise: Promise<Database> | null = null;

async function readFileDatabase(): Promise<Database> {
  const raw = await fs.readFile(/* turbopackIgnore: true */ DB_PATH, "utf8");
  const parsed = JSON.parse(raw) as Database;
  if (!parsed.settings || !parsed.categories || !parsed.items) {
    throw new Error("Malformed local database");
  }
  return parsed;
}

async function writeDatabase(database: Database): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const temporary = `${DB_PATH}.${process.pid}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(temporary, JSON.stringify(database, null, 2), "utf8");

  // Windows can briefly lock the destination during concurrent reads; retry
  // the atomic swap instead of failing the request.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await fs.rename(temporary, DB_PATH);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      const retryable = code === "EPERM" || code === "EBUSY" || code === "EACCES";
      if (!retryable || attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 25 * (attempt + 1)));
    }
  }
}

async function mutate<T>(operation: (database: Database) => T | Promise<T>): Promise<T> {
  return withWriteLock(async () => {
    const database = await readDatabase();
    const result = await operation(database);
    await writeDatabase(database);
    return result;
  });
}

function bySortOrder<T extends { sortOrder: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function localDatabasePath(): string {
  return DB_PATH;
}

export const localStore: DataStore = {
  async getSettings() {
    const database = await readDatabase();
    return database.settings;
  },

  async updateSettings(settings) {
    return mutate((database) => {
      database.settings = settings;
      return settings;
    });
  },

  async listCategories(includeInactive = false) {
    const database = await readDatabase();
    const rows = includeInactive
      ? database.categories
      : database.categories.filter((category) => category.isActive);
    return bySortOrder(rows);
  },

  async createCategory(input) {
    return mutate((database) => {
      const category: MenuCategory = {
        ...input,
        id: `cat-${crypto.randomUUID()}`,
      };
      database.categories.push(category);
      return category;
    });
  },

  async updateCategory(id, patch) {
    return mutate((database) => {
      const category = database.categories.find((row) => row.id === id);
      if (!category) throw new Error("Category not found");
      Object.assign(category, patch, { id });
      return category;
    });
  },

  async deleteCategory(id) {
    return mutate((database) => {
      database.categories = database.categories.filter((row) => row.id !== id);
      database.items = database.items.filter((row) => row.categoryId !== id);
    });
  },

  async listMenuItems(activeOnly = false) {
    const database = await readDatabase();
    const activeCategoryIds = new Set(
      database.categories.filter((category) => category.isActive).map((category) => category.id),
    );
    const rows = activeOnly
      ? database.items.filter((row) => row.isAvailable && activeCategoryIds.has(row.categoryId))
      : database.items;
    return [...rows].sort((a, b) =>
      a.categoryId === b.categoryId
        ? a.sortOrder - b.sortOrder
        : a.categoryId.localeCompare(b.categoryId),
    );
  },

  async createMenuItem(input) {
    return mutate((database) => {
      const item: MenuItem = { ...input, id: `item-${crypto.randomUUID()}` };
      database.items.push(item);
      return item;
    });
  },

  async updateMenuItem(id, patch) {
    return mutate((database) => {
      const item = database.items.find((row) => row.id === id);
      if (!item) throw new Error("Menu item not found");
      Object.assign(item, patch, { id });
      return item;
    });
  },

  async deleteMenuItem(id) {
    return mutate((database) => {
      database.items = database.items.filter((row) => row.id !== id);
    });
  },

  async listReservations(filter: ReservationFilter = {}) {
    const database = await readDatabase();
    return database.reservations
      .filter((row) => {
        if (filter.fromDate && row.reservationDate < filter.fromDate) return false;
        if (filter.toDate && row.reservationDate > filter.toDate) return false;
        if (filter.status && row.status !== filter.status) return false;
        return true;
      })
      .sort((a, b) =>
        a.reservationDate === b.reservationDate
          ? a.reservationTime.localeCompare(b.reservationTime)
          : a.reservationDate.localeCompare(b.reservationDate),
      );
  },

  async getReservation(id) {
    const database = await readDatabase();
    return database.reservations.find((row) => row.id === id) ?? null;
  },

  async findReservationByReference(reference) {
    const database = await readDatabase();
    const normalized = reference.trim().toUpperCase();
    return (
      database.reservations.find((row) => row.reference.toUpperCase() === normalized) ?? null
    );
  },

  async getReservationByReference(reference) {
    return localStore.findReservationByReference(reference);
  },

  async createReservation(input, validate) {
    return mutate((database) => {
      if (validate && !validate(database.reservations)) {
        throw new Error("CAPACITY_EXCEEDED");
      }
      const timestamp = new Date().toISOString();
      const reservation: Reservation = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      database.reservations.push(reservation);
      return reservation;
    });
  },

  async updateReservation(id, patch) {
    return mutate((database) => {
      const reservation = database.reservations.find((row) => row.id === id);
      if (!reservation) throw new Error("Reservation not found");
      Object.assign(reservation, patch, {
        id,
        updatedAt: new Date().toISOString(),
      });
      return reservation;
    });
  },

  async logNotification(input: NewNotification) {
    return mutate((database) => {
      database.notifications.unshift({
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      });
    });
  },

  async listNotifications(reservationId) {
    const database = await readDatabase();
    const rows = reservationId
      ? database.notifications.filter((row) => row.reservationId === reservationId)
      : database.notifications;
    return [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
};
