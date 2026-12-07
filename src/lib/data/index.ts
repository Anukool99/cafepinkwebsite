import "server-only";

import { localStore } from "./local";
import { supabaseStore } from "./supabase";
import type { DataStore } from "./types";

export function hasSupabaseAdminConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function hasSupabaseAuthConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

/**
 * Supabase is the production store. When it isn't configured yet, a local
 * JSON database (seeded with demo content) keeps the whole app — booking,
 * admin dashboard, menu editing — fully functional for development.
 */
export function getStore(): DataStore {
  return hasSupabaseAdminConfig() ? supabaseStore : localStore;
}

export const isLocalMode = !hasSupabaseAdminConfig();

export type { DataStore };
